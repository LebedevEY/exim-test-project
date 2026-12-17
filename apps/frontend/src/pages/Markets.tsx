import type { Report } from "@expim/contracts";
import { money, percent, costs } from "../shared/format";
import { MarketComparison } from "../widgets/Products";
import styles from "./Report.module.css";
export function Markets({ data }: { data: Report }) {
  const { Ozon, Wildberries } = data.markets;
  return (
    <>
      <article>
        <h2>Сравнение площадок</h2>
        <div className={styles.grid}>
          <span>Показатель</span>
          <b>Ozon</b>
          <b>Wildberries</b>
        </div>
        {(
          [
            ["profit", "Прибыль"],
            ["margin", "Маржинальность"],
            ["revenue", "Выручка"],
            ...costs,
          ] as const
        ).map(([k, title]) => {
          const a = Ozon?.[k],
            b = Wildberries?.[k];
          const positive = k === "margin" || k === "profit" || k === "revenue";
          if (k === "other" && !a && !b) return null;
          return (
            <div key={k} className={styles.grid}>
              <span>{title}</span>
              {[a, b].map((v, i) => (
                <b
                  key={i}
                  className={
                    positive && a != null && b != null && (i ? b > a : a > b)
                      ? styles.winner
                      : undefined
                  }
                >
                  {v == null ? "—" : k === "margin" ? percent(v) : money(v)}
                </b>
              ))}
            </div>
          );
        })}
      </article>
      <MarketComparison products={data.products} />
    </>
  );
}
