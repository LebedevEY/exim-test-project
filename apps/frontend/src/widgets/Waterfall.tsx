import type { Metrics } from "@expim/contracts";
import { costs, number } from "../shared/format";
import styles from "./Waterfall.module.css";
export function Waterfall({ data }: { data: Metrics }) {
  let balance = data.revenue;
  const steps = [{ label: "Выручка", from: 0, to: balance, color: "#315ff5" }];
  for (const [key, label] of costs) {
    if (!data[key]) continue;
    const from = balance;
    balance -= data[key];
    steps.push({
      label,
      from,
      to: balance,
      color: data[key] > 0 ? "#ee9061" : "#0eac84",
    });
  }
  steps.push({
    label: "Прибыль",
    from: 0,
    to: data.profit,
    color: data.profit < 0 ? "#d63855" : "#079577",
  });
  const values = steps.flatMap((s) => [s.from, s.to]);
  const min = Math.min(...values),
    range = Math.max(...values) - min || 1;
  const position = (v: number) => (100 * (v - min)) / range + "%";
  return (
    <section className={styles.chart}>
      <h3>Как формируется прибыль</h3>
      {steps.map(({ label, from, to, color }) => (
        <div key={label} className={styles.line}>
          <span>{label}</span>
          <div className={styles.track}>
            <span style={{ left: position(0) }} />
            <b
              style={{
                left: position(Math.min(from, to)),
                width: (100 * Math.abs(to - from)) / range + "%",
                background: color,
              }}
            />
          </div>
          <strong>{number(to - from, 2)} ₽</strong>
        </div>
      ))}
    </section>
  );
}
