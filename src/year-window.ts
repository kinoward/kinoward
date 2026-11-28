const DAY_MS = 86_400_000;
const DAYS = 365;
const localDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit',
});

interface DailyCount {
  date: string;
  count: number;
}

export interface Day extends DailyCount {
  level: 0 | 1 | 2 | 3 | 4;
}

/** The current Singapore calendar day and the 364 days before it, oldest first. */
export function yearWindow(asOf: string) {
  const end = Date.parse(asOf);
  const today = Date.parse(`${localDate.format(end)}T00:00:00+08:00`);
  const start = today - (DAYS - 1) * DAY_MS;
  const dates = Array.from({ length: DAYS }, (_, i) => localDate.format(start + i * DAY_MS));
  return { start, end, dates };
}

/** Zero has its own shade. The remaining four shades follow the nonzero-day quartiles. */
export function withHeatLevels(days: DailyCount[]): Day[] {
  const active = days.map(day => day.count).filter(count => count > 0).sort((a, b) => a - b);
  const quartiles = [0.25, 0.5, 0.75].map(fraction => active[Math.ceil(active.length * fraction) - 1]);
  return days.map(day => ({
    ...day,
    level: day.count === 0 ? 0 : (1 + quartiles.filter(threshold => day.count > threshold).length) as Day['level'],
  }));
}
