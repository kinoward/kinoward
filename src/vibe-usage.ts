import { yearWindow, type Day } from './year-window.ts';

const TIME_ZONE = 'Asia/Singapore';
const DAY_MS = 86_400_000;
// The dashboard endpoint returns detailed buckets and sessions. Limit each response to one month.
const CHUNK_MS = 30 * DAY_MS;

async function fetchBuckets(apiKey: string, from: number, to: number) {
  const url = new URL('https://vibefriends.com/api/usage');
  url.search = new URLSearchParams({
    from: new Date(from).toISOString(), to: new Date(to).toISOString(), tz: TIME_ZONE,
  }).toString();
  const response = await fetch(url, {
    headers: { authorization: `Bearer ${apiKey}`, accept: 'application/json' },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Vibe Usage API → HTTP ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data?.buckets)) throw new Error('Vibe Usage API 返回的 buckets 格式有误');
  return data.buckets;
}

export interface TokenUsage {
  days: Day[];
  total: number;
  topModels: { name: string; tokens: number }[];
}

/** Vibe Usage dashboard totals, oldest day first, including the current partial local day. */
export async function fetchTokenUsage(apiKey: string, asOf: string): Promise<TokenUsage> {
  const { start, end, dates } = yearWindow(asOf);
  const days = dates.map(date => ({ date, count: 0 }));
  const models = new Map<string, number>();

  for (let from = start; from <= end; from += CHUNK_MS) {
    // Vibe Usage includes both endpoints, with millisecond precision.
    const to = Math.min(from + CHUNK_MS - 1, end);
    for (const bucket of await fetchBuckets(apiKey, from, to)) {
      const at = typeof bucket?.bucketStart === 'string' ? Date.parse(bucket.bucketStart) : NaN;
      if (!Number.isFinite(at)) throw new Error('Vibe Usage API 返回的 bucketStart 格式有误');
      if (at < from || at > to) continue;
      // Match the dashboard's computedTotal. The transport's totalTokens excludes cache reads.
      // Older buckets already fold cache writes into inputTokens.
      const counts = [
        bucket.inputTokens, bucket.outputTokens, bucket.reasoningOutputTokens, bucket.cachedInputTokens,
        bucket.cacheCreation5mTokens ?? 0, bucket.cacheCreation1hTokens ?? 0,
      ];
      if (!counts.every(n => Number.isSafeInteger(n) && n >= 0)) {
        throw new Error('Vibe Usage API 返回的 Token 数量有误');
      }
      const day = days[Math.floor((at - start) / DAY_MS)];
      const tokens = counts.reduce((sum, n) => sum + n, 0);
      day.count += tokens;
      if (!Number.isSafeInteger(day.count)) throw new Error('每日 Token 数量超过可精确表示的范围');
      // Never display provider URLs or custom paths from a client as public labels.
      if (tokens && typeof bucket.model === 'string' && /^[a-z0-9][a-z0-9._-]{0,79}$/i.test(bucket.model)) {
        models.set(bucket.model, (models.get(bucket.model) ?? 0) + tokens);
      }
    }
  }
  const topModels = [...models].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 3).map(([name, tokens]) => ({ name, tokens }));
  return { days, topModels, total: days.reduce((sum, day) => sum + day.count, 0) };
}
