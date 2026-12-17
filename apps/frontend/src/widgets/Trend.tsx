import styles from "./Trend.module.css";
import { useEffect, useRef, useState } from "react";
import { Checkbox, Segmented } from "antd";
import { init, use, graphic } from "echarts/core";
import { LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { Report } from "@expim/contracts";
import { money, number, totalCost } from "../shared/format";
import { buckets } from "../entities/trends";
use([LineChart, GridComponent, TooltipComponent, CanvasRenderer]);
const sales = [
  ["revenue", "Выручка", "#3667fa"],
  ["profit", "Прибыль", "#0bb58c"],
] as const;
const expenseLines = [
  ["total", "Все расходы", "#8359ec"],
  ["ads", "Реклама", "#ef9521"],
] as const;
export function Trend({
  report,
  expenses = false,
}: {
  report: Report;
  expenses?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [weekly, setWeekly] = useState(false),
    [requested, setCompare] = useState(false);
  const compare = requested && report.coverage.previousPeriodComplete;
  const lines = expenses ? expenseLines : sales;
  useEffect(() => {
    const chart = init(ref.current!);
    const current = buckets(report.days, weekly);
    const history = buckets(report.previousDays, weekly);
    const series = (previous: boolean) =>
      lines.flatMap(([key, title, color]) => {
        const groups = previous ? history : current;
        const values = groups.map(({ items }) =>
          items.reduce(
            (sum, item) =>
              sum + (key === "total" ? totalCost(item) : item[key]),
            0,
          ),
        );
        const partial = groups.length > 1 && groups.at(-1)?.partial;
        const line = {
          name: title + (previous ? " · ранее" : ""),
          type: "line",
          smooth: 0.22,
          symbol: "circle",
          showSymbol: groups.length === 1,
          symbolSize: 6,
          itemStyle: { color },
          lineStyle: {
            width: previous ? 1.7 : 3,
            type: previous ? "dashed" : "solid",
            opacity: previous ? 0.55 : 1,
          },
        };
        const main = {
          ...line,
          data: partial ? values.slice(0, -1) : values,
          areaStyle: previous
            ? undefined
            : {
                color: new graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: color + "38" },
                  { offset: 1, color: color + "02" },
                ]),
              },
        };
        return partial
          ? [
              main,
              {
                ...line,
                lineStyle: { ...line.lineStyle, type: "dotted" },
                showSymbol: true,
                data: values.map((v, i) => (i >= values.length - 2 ? v : null)),
              },
            ]
          : [main];
      });
    chart.setOption({
      animation: false,
      grid: { left: 4, right: 20, bottom: 3, top: 15, containLabel: true },
      tooltip: {
        trigger: "axis",
        confine: true,
        formatter: (
          points: {
            dataIndex: number;
            seriesName: string;
            value: number | null;
            marker: string;
          }[],
        ) => {
          const i = points[0].dataIndex;
          const values = new Map(
            points
              .filter((p) => p.value != null)
              .map((p) => [
                p.seriesName,
                p.marker + p.seriesName + "  " + money(p.value!),
              ]),
          );
          return [
            current[i].label,
            ...(compare ? ["Ранее · " + history[i].label] : []),
            ...values.values(),
          ].join("<br>");
        },
      },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: current.map((g) => g.label.split(" – ")[0]),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: "#697891", margin: 14, hideOverlap: true },
      },
      yAxis: {
        type: "value",
        splitNumber: 4,
        axisLabel: {
          color: "#697891",
          formatter: (v: number) =>
            Math.abs(v) >= 1e6
              ? number(v / 1e6, 2) + " млн"
              : Math.abs(v) >= 1000
                ? number(v / 1000, 1) + " тыс."
                : number(v),
        },
        splitLine: { lineStyle: { type: "dashed", color: "#e4e9f1" } },
      },
      series: [...series(false), ...(compare ? series(true) : [])],
    });
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [report, weekly, compare, lines]);
  return (
    <article>
      <div className="between">
        <h2>Динамика {expenses ? "расходов" : "продаж"}</h2>
        <Segmented
          options={["По дням", "По неделям"]}
          onChange={(v) => setWeekly(v === "По неделям")}
        />
      </div>
      <div className={styles.legend}>
        {lines.map(([key, title, color]) => (
          <span key={key}>
            <i style={{ background: color }} />
            {title}
          </span>
        ))}
        <Checkbox
          disabled={!report.coverage.previousPeriodComplete}
          checked={compare}
          onChange={(e) => setCompare(e.target.checked)}
        >
          Сравнить
        </Checkbox>
      </div>
      <div className={styles.plot} ref={ref} />
      {weekly && report.days.length % 7 !== 0 && (
        <small>
          Неполная неделя · {buckets(report.days, true).at(-1)?.label}
        </small>
      )}
    </article>
  );
}
