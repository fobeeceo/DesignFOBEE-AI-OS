/**
 * HTML에서 점검에 필요한 값만 뽑는다. 외부 파서 의존성 없이 정규식으로 처리한다
 * (렌더링이 아니라 "AI 크롤러가 받는 원문"을 보는 것이 목적이라 이 정도로 충분하다).
 */

export interface ParsedPage {
  title: string | null;
  metaDescription: string | null;
  canonical: string | null;
  lang: string | null;
  h1: string[];
  headings: string[];
  /** 파싱에 성공한 JSON-LD 객체들 (@graph는 펼친다) */
  jsonLd: Record<string, unknown>[];
  jsonLdErrors: number;
  /** 스크립트·스타일·태그를 뺀 본문 글자 */
  text: string;
  imageCount: number;
  imagesWithAlt: number;
}

function decode(s: string): string {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&middot;/g, '·');
}

function attr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'));
  return m ? decode(m[2] ?? m[3] ?? '').trim() : null;
}

function metaContent(html: string, key: string, value: string): string | null {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    if ((attr(tag, key) ?? '').toLowerCase() === value) return attr(tag, 'content');
  }
  return null;
}

function stripTags(s: string): string {
  return decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function flattenLd(node: unknown, out: Record<string, unknown>[]): void {
  if (Array.isArray(node)) node.forEach((n) => flattenLd(n, out));
  else if (node && typeof node === 'object') {
    const obj = node as Record<string, unknown>;
    if (Array.isArray(obj['@graph'])) flattenLd(obj['@graph'], out);
    if (obj['@type']) out.push(obj);
  }
}

export function parseHtml(html: string): ParsedPage {
  const jsonLd: Record<string, unknown>[] = [];
  let jsonLdErrors = 0;
  for (const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      flattenLd(JSON.parse(m[1].trim()), jsonLd);
    } catch {
      jsonLdErrors++;
    }
  }

  const body = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const canonicalTag = (html.match(/<link\b[^>]*>/gi) ?? []).find((t) => (attr(t, 'rel') ?? '').toLowerCase() === 'canonical');
  const htmlTag = html.match(/<html\b[^>]*>/i)?.[0] ?? '';
  const imgs = body.match(/<img\b[^>]*>/gi) ?? [];

  return {
    title: titleMatch ? stripTags(titleMatch[1]) || null : null,
    metaDescription: metaContent(html, 'name', 'description') ?? metaContent(html, 'property', 'og:description'),
    canonical: canonicalTag ? attr(canonicalTag, 'href') : null,
    lang: attr(htmlTag, 'lang'),
    h1: [...body.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1])).filter(Boolean),
    headings: [...body.matchAll(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/gi)].map((m) => stripTags(m[1])).filter(Boolean),
    jsonLd,
    jsonLdErrors,
    text: stripTags(body),
    imageCount: imgs.length,
    imagesWithAlt: imgs.filter((t) => (attr(t, 'alt') ?? '').length > 0).length,
  };
}

/** JSON-LD 객체의 @type을 배열로 */
export function ldTypes(node: Record<string, unknown>): string[] {
  const t = node['@type'];
  return (Array.isArray(t) ? t : [t]).filter((x): x is string => typeof x === 'string');
}
