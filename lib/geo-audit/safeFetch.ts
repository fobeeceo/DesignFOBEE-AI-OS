/**
 * 외부 사이트 수집 — 서버가 임의 주소로 요청을 보내므로 SSRF(서버를 통한 내부망 접근)를 막는다.
 *
 * - http/https만 허용, 포트는 80/443만
 * - DNS로 풀린 모든 IP가 공인 주소일 때만 요청 (사설·루프백·링크로컬·클라우드 메타데이터 차단)
 * - 리다이렉트는 직접 따라가며 매번 다시 검사 (최대 3번)
 * - 10초 제한, 본문 2MB 제한
 *
 * ⚠️ DNS 확인과 실제 연결 사이에 주소가 바뀌는 공격(DNS rebinding)까지 완전히 막지는 못한다.
 *    관리자 전용 API에서만 호출하므로 이 수준으로 둔다.
 */
import { lookup } from 'dns/promises';
import { isIP } from 'net';
import type { FetchedResource } from './types';

const TIMEOUT_MS = 10_000;
const MAX_BYTES = 2_000_000;
const MAX_REDIRECTS = 3;
/** 개인 정보 없는 일반 이름 — 고객 사이트 로그에 남는다 */
const USER_AGENT = 'Mozilla/5.0 (compatible; FOBEE-AI-Visibility-Audit/1.0)';

function ipv4ToInt(ip: string): number {
  return ip.split('.').reduce((n, o) => (n << 8) + Number(o), 0) >>> 0;
}

function inRange(ip: string, cidr: string): boolean {
  const [base, bits] = cidr.split('/');
  const mask = Number(bits) === 0 ? 0 : (~0 << (32 - Number(bits))) >>> 0;
  return (ipv4ToInt(ip) & mask) === (ipv4ToInt(base) & mask);
}

const BLOCKED_V4 = [
  '0.0.0.0/8', '10.0.0.0/8', '100.64.0.0/10', '127.0.0.0/8', '169.254.0.0/16',
  '172.16.0.0/12', '192.0.0.0/24', '192.168.0.0/16', '198.18.0.0/15', '224.0.0.0/4', '240.0.0.0/4',
];

/** 공인 IP가 아니면 true */
export function isPrivateAddress(ip: string): boolean {
  if (isIP(ip) === 4) return BLOCKED_V4.some((c) => inRange(ip, c));
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase();
    if (v === '::' || v === '::1') return true;
    const mapped = v.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateAddress(mapped[1]);
    return /^(fc|fd|fe8|fe9|fea|feb|ff)/.test(v);
  }
  return true;
}

/** 요청해도 되는 주소인지 검사. 문제가 있으면 사유 문자열, 없으면 null */
export async function checkUrlAllowed(raw: string): Promise<string | null> {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return '주소 형식이 올바르지 않습니다.';
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return 'http 또는 https 주소만 진단할 수 있습니다.';
  if (u.port && u.port !== '80' && u.port !== '443') return '기본 포트(80·443)가 아닌 주소는 진단하지 않습니다.';
  if (u.username || u.password) return '계정 정보가 들어간 주소는 진단하지 않습니다.';
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) return '내부 주소는 진단하지 않습니다.';
  let addrs: { address: string }[];
  try {
    addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  } catch {
    return '도메인을 찾을 수 없습니다.';
  }
  if (addrs.length === 0 || addrs.some((a) => isPrivateAddress(a.address))) return '공인 주소가 아닌 곳은 진단하지 않습니다.';
  return null;
}

async function readLimited(res: Response): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) return '';
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BYTES) {
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }
  return new TextDecoder('utf-8').decode(Buffer.concat(chunks));
}

/** 안전 검사를 거쳐 GET 요청. 실패해도 예외를 던지지 않고 ok:false로 돌려준다. */
export async function safeFetch(url: string): Promise<FetchedResource> {
  const started = Date.now();
  let current = url;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const blocked = await checkUrlAllowed(current);
    if (blocked) return { url, ok: false, status: null, body: null, error: blocked };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(current, {
        redirect: 'manual',
        signal: controller.signal,
        headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xhtml+xml,text/plain,application/xml;q=0.9,*/*;q=0.5' },
      });
      if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
        current = new URL(res.headers.get('location')!, current).toString();
        continue;
      }
      const body = await readLimited(res);
      return { url, ok: res.ok, status: res.status, body, finalUrl: current, elapsedMs: Date.now() - started };
    } catch (err) {
      const aborted = controller.signal.aborted;
      return {
        url,
        ok: false,
        status: null,
        body: null,
        error: aborted ? `응답 시간 초과 (${TIMEOUT_MS / 1000}초)` : err instanceof Error ? err.message : String(err),
      };
    } finally {
      clearTimeout(timer);
    }
  }
  return { url, ok: false, status: null, body: null, error: '리다이렉트가 너무 많습니다.' };
}
