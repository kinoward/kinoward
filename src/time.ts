// Date helpers pinned to the profile's time zone (Asia/Shanghai), so output does not depend on the runner.
const TZ = 'Asia/Shanghai';

const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const mdhm = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });

/** 2026-11-28 */
export const shanghaiDate = (iso: string) => ymd.format(new Date(iso));

/** 11-28 08:12 */
export const shanghaiStamp = (iso: string) => mdhm.format(new Date(iso)).replace(', ', ' ').replace(/\//g, '-');

/** Whole calendar days between two instants, counted in Shanghai dates. */
export function daysSince(fromIso: string, toIso: string): number {
  const a = Date.parse(shanghaiDate(fromIso));
  const b = Date.parse(shanghaiDate(toIso));
  return Math.round((b - a) / 86_400_000);
}
