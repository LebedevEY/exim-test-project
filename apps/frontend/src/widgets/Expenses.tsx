import styles from "./Expenses.module.css";
import { Info } from "lucide-react";
import { Tooltip } from "antd";
import { money, percent, totalCost, costs } from "../shared/format";
import type { Metrics } from "@expim/contracts";
export function Expenses({ metrics: m }: { metrics: Metrics }) {
  const total = totalCost(m);
  let angle = 0;
  const visible = costs.filter(([k]) => m[k] !== 0);
  const positive = visible.every(([k]) => m[k] > 0);
  const segments = visible.map(([k, , color]) => {
    const start = angle;
    angle += total ? (m[k] / total) * 360 : 0;
    return (
      color +
      " " +
      start +
      "deg " +
      Math.max(start, angle - 1.6) +
      "deg, white " +
      Math.max(start, angle - 1.6) +
      "deg " +
      angle +
      "deg"
    );
  });
  return (
    <article>
      <h2>
        Структура расходов{" "}
        <Tooltip title="Переменные расходы за выбранный период">
          <Info size={15} />
        </Tooltip>
      </h2>
      <div className={styles.breakdown}>
        <div
          className={styles.ring}
          style={{
            background:
              total && positive
                ? "conic-gradient(" + segments.join(",") + ")"
                : "#eef1f7",
          }}
        >
          <div>
            Всего<b>{money(total)}</b>
          </div>
        </div>
        <div className={styles.costList}>
          {visible.map(([key, title, color]) => (
            <div key={key}>
              <i style={{ background: color }} />
              <div>
                {title}
                <b>{money(m[key])}</b>
              </div>
              <span>{percent(total ? (100 * m[key]) / total : null)}</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
