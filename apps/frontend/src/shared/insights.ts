import type { Insight } from "@expim/contracts";
import { money, number, percent } from "./format";
export function insightTitle({
  type,
  currentValue: now,
  previousValue: prev,
}: Insight) {
  const delta = number(Math.abs((now ?? 0) - (prev ?? 0)), 1) + " п.п.";
  switch (type) {
    case "loss":
      return now === null
        ? "Расходы без положительной выручки"
        : "Отрицательная маржа " + percent(now);
    case "stopped":
      return "Продажи остановились · ранее " + money(prev ?? 0);
    case "adGrowth":
      return "Доля рекламы выросла на " + delta;
    case "marketGap":
      return "Разрыв маржи между площадками " + delta;
    case "lowMargin":
      return "Высокая выручка при марже " + percent(now);
    case "marginDrop":
      return "Маржинальность снизилась на " + delta;
  }
}
