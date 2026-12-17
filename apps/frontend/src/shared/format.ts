import type { Metrics } from "@expim/contracts";
export const number = (n: number, digits = 0) =>
  n.toLocaleString("ru-RU", { maximumFractionDigits: digits });
export const money = (n: number) => number(n) + " ₽";
export const percent = (n: number | null) =>
  n === null ? "—" : number(n, 1) + " %";
export const costs = [
  ["cost", "Себестоимость", "#3968f6"],
  ["commission", "Комиссии", "#8359ec"],
  ["logistics", "Логистика", "#20b9aa"],
  ["ads", "Реклама", "#ffa640"],
  ["other", "Прочие", "#e66683"],
] as const;
export const totalCost = (m: Metrics) =>
  costs.reduce((sum, [key]) => sum + m[key], 0);
export const shortDate = (date: string) =>
  new Date(date)
    .toLocaleDateString("ru", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    })
    .replace(".", "");
