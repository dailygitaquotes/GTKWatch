import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { SIKKIM_EXPRESS } from '../config';
import type { NewsItem } from '../types';
import { loadNews, saveNews } from './storage';

const REFRESH_MS = 30 * 60 * 1000;
const TIMEOUT_MS = 20_000;
const KEEP = 15;

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** Plain text from a feed title: entities decoded, tags and extra spaces removed. */
function cleanText(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[|\]\]>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&(\w+);/g, (all, name: string) => ENTITIES[name] ?? all)
    .replace(/<[^>]*>/g, '')
    // The feed sometimes has curly quotes and dashes saved in the wrong encoding.
    .replace(/â€[˜™]/g, "'")
    .replace(/â€[œ\u009d]/g, '"')
    .replace(/â€[“”]/g, '–')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Only addresses on Sikkim Express's own site are ever opened or loaded. */
const ownAddress = (url: string) => (/^https:\/\/(www\.)?sikkimexpress\.com\//.test(url) ? url : '');

/**
 * When the story really went online. The paper often sets publishedDate (Indian
 * time) to the next day's edition, so the earlier of that and updatedDate (UTC) is used.
 */
function postedAt(published: string, updated: string): string {
  const iso = (value: string, zone: string) =>
    /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(value) ? Date.parse(`${value.replace(' ', 'T')}${zone}`) : NaN;
  const times = [iso(published, '+05:30'), iso(updated, 'Z')].filter((t) => !Number.isNaN(t));
  return times.length ? new Date(Math.min(...times)).toISOString() : '';
}

/** Takes the headline, picture, date and link. The article text is left on their site. */
export function parseFeed(xml: string): NewsItem[] {
  const field = (item: string, tag: string) => item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] ?? '';
  return (xml.match(/<item>[\s\S]*?<\/item>/g) ?? [])
    .map((raw) => {
      const item = raw.replace(/<description>[\s\S]*?<\/description>/, '');
      return {
        id: field(item, 'uniqueId').trim(),
        title: cleanText(field(item, 'title')),
        url: ownAddress(cleanText(field(item, 'link'))),
        image: ownAddress(cleanText(field(item, 'thumbimage'))),
        publishedAt: postedAt(field(item, 'publishedDate').trim(), field(item, 'updatedDate').trim()),
      };
    })
    .filter((n) => n.id && n.title && n.url)
    .slice(0, KEEP);
}

async function fetchNews(): Promise<NewsItem[]> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(SIKKIM_EXPRESS.feed, { signal: abort.signal });
    if (!res.ok) throw new Error(`Feed answered ${res.status}`);
    const items = parseFeed(await res.text());
    if (!items.length) throw new Error('Feed had no items');
    return items;
  } finally {
    clearTimeout(timer);
  }
}

/** Shows the last saved headlines at once, then gets new ones when there is internet. */
export function useSikkimExpress() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [checkedAt, setCheckedAt] = useState(0);
  const lastFetch = useRef(0);
  const busy = useRef(false);

  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setStatus('loading');
    try {
      const fresh = await fetchNews();
      lastFetch.current = Date.now();
      setCheckedAt(Date.now());
      setItems(fresh);
      setStatus('ready');
      saveNews(fresh).catch(() => {}); // only a copy for offline reading
    } catch {
      setStatus('failed');
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    loadNews().then((saved) => setItems((now) => (now.length ? now : saved)));
    refresh();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && Date.now() - lastFetch.current > REFRESH_MS) refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  return { items, status, checkedAt, refresh };
}
