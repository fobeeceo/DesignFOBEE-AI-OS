/**
 * robots.txt 원문을 읽어 AI 크롤러가 사이트 전체(/)에서 막혔는지 판단한다.
 * 봇 이름이 직접 적힌 그룹이 있으면 그 그룹을, 없으면 * 그룹을 따른다 (robots.txt 표준).
 */
import { AI_CRAWLERS } from '../ai-search/crawlers';

interface Group {
  agents: string[];
  allow: string[];
  disallow: string[];
}

export function parseRobotsTxt(text: string): Group[] {
  const groups: Group[] = [];
  let current: Group | null = null;
  let lastWasAgent = false;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === 'user-agent') {
      if (!current || !lastWasAgent) {
        current = { agents: [], allow: [], disallow: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (!current) continue;
    if (key === 'allow' && value) current.allow.push(value);
    if (key === 'disallow' && value) current.disallow.push(value);
  }
  return groups;
}

/** 사이트 전체가 막힌 AI 크롤러 이름 목록 */
export function blockedCrawlersFromRobotsTxt(text: string): string[] {
  const groups = parseRobotsTxt(text);
  return AI_CRAWLERS.filter((bot) => {
    const name = bot.toLowerCase();
    const own = groups.filter((g) => g.agents.includes(name));
    const applicable = own.length > 0 ? own : groups.filter((g) => g.agents.includes('*'));
    return applicable.some((g) => g.disallow.includes('/') && !g.allow.includes('/'));
  });
}
