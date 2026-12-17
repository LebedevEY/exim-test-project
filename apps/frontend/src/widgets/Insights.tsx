import { Drawer } from "antd";
import { useState } from "react";
import { insightTitle } from "../shared/insights";
import type { Product, Insight } from "@expim/contracts";
import { money } from "../shared/format";
import { ArrowRight, TriangleAlert, ChartNoAxesCombined } from "lucide-react";
import styles from "./Insights.module.css";
export function Insights({
  products,
  risks,
  open,
}: {
  products: Product[];
  risks: Insight[];
  open: (sku?: string) => void;
}) {
  const losses = products.filter((p) => p.profit < 0);
  const [showAll, setShowAll] = useState(false);
  const names = new Map(products.map((p) => [p.sku, p.name]));
  const risk = risks[0];
  if (!losses.length && !risk) return null;
  return (
    <section className={styles.insights}>
      {losses.length > 0 && (
        <button onClick={() => open()}>
          <TriangleAlert />
          <span>
            <b>
              Убыток по {losses.length} SKU ·{" "}
              {money(-losses.reduce((s, p) => s + p.profit, 0))}
            </b>
            Наибольший убыток · {losses.at(-1)?.name}
          </span>
          <ArrowRight />
        </button>
      )}
      {risk && (
        <button onClick={() => setShowAll(true)}>
          <ChartNoAxesCombined />
          <span>
            <b>{insightTitle(risk)}</b>
            {names.get(risk.sku)} · Все отклонения ({risks.length})
          </span>
          <ArrowRight />
        </button>
      )}
      <Drawer
        open={showAll}
        onClose={() => setShowAll(false)}
        title="Требуют внимания"
        width="min(460px,100vw)"
      >
        {risks.map((item) => (
          <button
            className={styles.risk}
            key={item.sku + item.type}
            onClick={() => open(item.sku)}
          >
            <b>{names.get(item.sku)}</b>
            {insightTitle(item)}
            <small>
              {item.type === "loss" ? "Убыток" : "Оценка влияния"} ·{" "}
              {money(item.impact)}
            </small>
          </button>
        ))}
      </Drawer>
    </section>
  );
}
