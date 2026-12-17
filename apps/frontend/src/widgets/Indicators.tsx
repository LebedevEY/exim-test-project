import styles from "./Indicators.module.css";
import { Tooltip } from "antd";
import { change } from "../entities/trends";
import type { Report } from "@expim/contracts";
import { money, number, percent } from "../shared/format";
import {
  Wallet,
  ChartNoAxesCombined,
  Percent,
  ShoppingBag,
  TriangleAlert,
  ArrowDownRight,
  ArrowUpRight,
} from "lucide-react";
const indicators = [
  [
    "profit",
    "Маржинальная прибыль",
    ChartNoAxesCombined,
    "#08ae86",
    "Выручка за вычетом всех переменных расходов",
  ],
  ["revenue", "Выручка", Wallet, "#3767fa", "Продажи за вычетом возвратов"],
  [
    "margin",
    "Маржинальность",
    Percent,
    "#8955ee",
    "Доля маржинальной прибыли в выручке",
  ],
  [
    "units",
    "Продано, шт.",
    ShoppingBag,
    "#eb9024",
    "Количество проданных единиц за вычетом возвратов",
  ],
  [
    "losses",
    "Убыточные товары",
    TriangleAlert,
    "#ec5260",
    "Количество артикулов с отрицательной прибылью",
  ],
] as const;

function Spark({
  values,
  color,
  id,
}: {
  values: number[];
  color: string;
  id: string;
}) {
  const min = Math.min(...values),
    range = Math.max(...values) - min;
  const points = values
    .map((v, i) =>
      [
        (i * 100) / Math.max(1, values.length - 1),
        range ? 30 - ((v - min) * 26) / range : 16,
      ].join(","),
    )
    .join(" ");
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 38"
      preserveAspectRatio="none"
      className={styles.spark}
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".23" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={"0,38 " + points + " 100,38"}
        fill={"url(#" + id + ")"}
      />
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Indicators({
  current,
  coverage,
  previous,
  days,
  showLosses,
}: Report & { showLosses: () => void }) {
  return (
    <section className={styles.metrics}>
      {indicators.map(([key, label, Icon, color, hint]) => {
        const now = current[key],
          prev = coverage.previousPeriodComplete ? previous[key] : null;
        const raw = change(now, prev, key === "margin" || key === "losses");
        const delta = raw === null ? null : Math.round(raw * 10) / 10;
        const value = (n: number | null) =>
          n === null
            ? "—"
            : key === "margin"
              ? percent(n)
              : key === "profit" || key === "revenue"
                ? money(n)
                : number(n);
        return (
          <article
            key={key}
            className={key === "profit" ? styles.primaryMetric : undefined}
          >
            <Tooltip title={hint}>
              <div className={styles.caption}>
                <Icon size={17} color={color} />
                {label}
              </div>
            </Tooltip>
            <strong>{value(now)}</strong>
            <div className="between">
              <Tooltip title={"Предыдущий период · " + value(prev)}>
                <span
                  className={
                    "change " +
                    (!delta
                      ? ""
                      : delta > 0 !== (key === "losses")
                        ? "good"
                        : "bad")
                  }
                >
                  {!!delta &&
                    (delta > 0 ? <ArrowUpRight /> : <ArrowDownRight />)}
                  {delta === null
                    ? "—"
                    : number(Math.abs(delta), 1) +
                      (key === "margin"
                        ? " п.п."
                        : key === "losses"
                          ? ""
                          : "%")}
                </span>
              </Tooltip>
              {key === "losses" ? (
                <button className={styles.lossLink} onClick={showLosses}>
                  К товарам ↗
                </button>
              ) : (
                <Spark
                  id={key}
                  color={color}
                  values={days.map((day) => day[key] ?? 0)}
                />
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
