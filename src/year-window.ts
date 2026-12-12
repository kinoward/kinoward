const DAY_MS = 86_400_000;
const DAYS = 365;
const localDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit',
});

export interface Day {
  date: string;
  count: number;
}

/** The current Singapore calendar day and the 364 days before it, oldest first. */
export function yearWindow(asOf: string) {
  const end = Date.parse(asOf);
  const today = Date.parse(`${localDate.format(end)}T00:00:00+08:00`);
  const start = today - (DAYS - 1) * DAY_MS;
  const dates = Array.from({ length: DAYS }, (_, i) => localDate.format(start + i * DAY_MS));
  return { start, end, dates };
}

// GitHub weeks start on Sunday. Partial weeks at either end belong to the same 365-day window.
export function weeklyTotals(days: Day[]): number[] {
  const weeks: number[] = [];
  for (const { date, count } of days) {
    if (weeks.length === 0 || new Date(date).getUTCDay() === 0) weeks.push(0);
    weeks[weeks.length - 1] += count;
  }
  return weeks;
}
