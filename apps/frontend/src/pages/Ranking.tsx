import type { Product } from "@expim/contracts";
import { money } from "../shared/format";
import styles from "./Ranking.module.css";

export function Ranking({
  rows,
  open,
}: {
  rows: Product[];
  open: (sku: string) => void;
}) {
  if (rows.length < 2) return null;
  const top = rows.slice(0, 3);
  const max = Math.max(1, ...top.map((p) => Math.abs(p.profit)));
  return (
    <article className={styles.ranking}>
      <h2>Рейтинг по прибыли</h2>
      {top.map((p, index) => (
        <button key={p.sku} onClick={() => open(p.sku)}>
          <span>{index + 1}</span>
          <span>{p.name}</span>
          <span className={styles.track}>
            <i
              style={{
                width: (Math.abs(p.profit) / max) * 100 + "%",
                background: p.profit < 0 ? "#e96171" : "var(--accent)",
              }}
            />
          </span>
          <b className={p.profit < 0 ? "negative" : ""}>{money(p.profit)}</b>
        </button>
      ))}
    </article>
  );
}
