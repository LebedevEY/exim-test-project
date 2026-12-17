import type { Report } from "@expim/contracts";
import { shortDate } from "../shared/format";
export function buckets(days: Report["days"], weekly: boolean) {
  const step = weekly ? 7 : 1;
  return days
    .filter((_, i) => i % step === 0)
    .map((_, i) => {
      const items = days.slice(i * step, (i + 1) * step);
      const first = shortDate(items[0].date);
      return {
        items,
        partial: items.length < step,
        label: weekly
          ? first +
            " – " +
            shortDate(items.at(-1)!.date) +
            " · " +
            items.length +
            " дн."
          : first,
      };
    });
}
export function change(
  now: number | null,
  prev: number | null,
  absolute: boolean,
) {
  if (now === null || prev === null) return null;
  if (absolute) return now - prev;
  return prev ? ((now - prev) / Math.abs(prev)) * 100 : null;
}
