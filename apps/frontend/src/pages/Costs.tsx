import type { Report } from "@expim/contracts";
import { money, percent, costs } from "../shared/format";
import { Trend } from "../widgets/Trend";
import { Expenses } from "../widgets/Expenses";
import styles from "./Report.module.css";
export function Costs({ data }: { data: Report }) {
  return (
    <>
      <section className="charts">
        <Trend report={data} expenses />
        <Expenses metrics={data.current} />
      </section>
      <article>
        <h2>Расходы по статьям</h2>
        <div className={styles.grid}>
          <span>Статья</span>
          <b>Сумма</b>
          <b>Доля выручки</b>
          <b>Ранее</b>
        </div>
        {costs.map(([k, label]) => (
          <div key={k} className={styles.grid}>
            <span>{label}</span>
            <b>{money(data.current[k])}</b>
            <b>
              {percent(
                data.current.revenue > 0
                  ? (data.current[k] / data.current.revenue) * 100
                  : null,
              )}
            </b>
            <b>
              {data.coverage.previousPeriodComplete
                ? money(data.previous[k])
                : "—"}
            </b>
          </div>
        ))}
      </article>
    </>
  );
}
