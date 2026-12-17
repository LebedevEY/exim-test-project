import { Pagination } from "antd";
import { Waterfall } from "./Waterfall";
import { usePagination } from "../features/pagination";
import { useState } from "react";
import { Select, Drawer, Input, Segmented, Table } from "antd";
import {
  ChevronRight,
  Headphones,
  Plug,
  Package,
  Search,
  Watch,
} from "lucide-react";
import type { Metrics, Product } from "@expim/contracts";
import { number, money, percent, costs, totalCost } from "../shared/format";

import { useSearchParams } from "react-router-dom";
import type { Update } from "../entities/report";
import styles from "./Products.module.css";
const icons: Record<string, typeof Package> = {
  Аксессуары: Watch,
  Аудио: Headphones,
  Питание: Plug,
};
function ProductName({ item }: { item: Product }) {
  const Icon = icons[item.category] ?? Package;
  return (
    <div className={styles.product}>
      <span>
        {item.imageUrl ? (
          <img
            alt=""
            src={item.imageUrl}
            width={40}
            height={40}
            loading="lazy"
          />
        ) : (
          <Icon size={24} />
        )}
      </span>
      <div>
        {item.name}
        <small>
          {item.sku}
          {item.stopped ? " · Продажи остановились" : ""}
        </small>
      </div>
    </div>
  );
}
function Details({ data, title }: { data: Metrics; title: string }) {
  return (
    <section className={styles.details}>
      <h3>{title}</h3>
      {(
        [
          ["revenue", "Выручка"],
          ...costs,
          ["profit", "Маржинальная прибыль"],
        ] as const
      )
        .filter(([key]) => key !== "other" || data.other !== 0)
        .map(([key, label]) => (
          <div key={key} className="between">
            {label}
            <b>{number(data[key], 2)} ₽</b>
          </div>
        ))}
      <div className="between">
        Маржинальность<b>{percent(data.margin)}</b>
      </div>
    </section>
  );
}
export function Products({
  products,
  rows,
  update,
}: {
  products: Product[];
  rows: Product[];
  update: Update;
}) {
  const { mobile, pagination, visible } = usePagination(rows);
  const [sku, select] = useState<string>();
  const [params] = useSearchParams();
  const selected = products.find((item) => item.sku === sku);
  const filter = params.get("filter") ?? "";
  const search = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  return (
    <article className={styles.table}>
      <div className={"between " + styles.tools}>
        <h2>
          Товары <small>{rows.length}</small>
        </h2>
        <Segmented
          options={[
            { label: "Все", value: "" },
            { label: "Прибыльные", value: "profit" },
            { label: "Убыточные", value: "loss" },
          ]}
          value={filter}
          onChange={(filter) => update({ filter })}
        />
        <Select
          aria-label="Категория"
          className={styles.category}
          value={category}
          onChange={(category) => update({ category })}
          options={["", ...new Set(products.map((p) => p.category))].map(
            (value) => ({ value, label: value || "Все категории" }),
          )}
        />
        <Input
          allowClear
          prefix={<Search size={16} />}
          placeholder="Поиск по названию или SKU"
          value={search}
          onChange={(e) => update({ q: e.target.value }, true)}
        />
      </div>
      {mobile ? (
        <div className={styles.mobile}>
          {rows.length === 0 && <p>Нет подходящих товаров</p>}
          {visible.map((p) => (
            <button key={p.sku} onClick={() => select(p.sku)}>
              <ProductName item={p} />
              <div>
                Выручка <b>{money(p.revenue)}</b>
              </div>
              <div>
                Прибыль{" "}
                <b className={p.profit < 0 ? "negative" : ""}>
                  {money(p.profit)}
                </b>
              </div>
              <div>
                Маржинальность <b>{percent(p.margin)}</b>
              </div>
            </button>
          ))}
          <Pagination {...pagination} />
        </div>
      ) : (
        <Table<Product>
          className={styles.desktop}
          rowKey="sku"
          pagination={pagination}
          scroll={{ x: 940 }}
          dataSource={rows}
          onRow={(item) => ({ onClick: () => select(item.sku) })}
          columns={[
            {
              title: "Товар",
              sorter: (a, b) => a.name.localeCompare(b.name),
              render: (_, item) => (
                <button onClick={() => select(item.sku)}>
                  <ProductName item={item} />
                </button>
              ),
            },
            {
              title: "Площадки",
              render: (_, item) => (
                <div className={styles.badges}>
                  {Object.keys(item.markets)
                    .sort()
                    .map((m) => (
                      <span className={m} key={m}>
                        {m === "Ozon" ? "Ozon" : "WB"}
                      </span>
                    ))}
                </div>
              ),
            },
            {
              title: "Продано, шт.",
              align: "right",
              sorter: (a, b) => a.units - b.units,
              render: (_, p) => number(p.units),
            },
            {
              title: "Выручка",
              align: "right",
              sorter: (a, b) => a.revenue - b.revenue,
              render: (_, p) => money(p.revenue),
            },
            {
              title: "Расходы",
              align: "right",
              sorter: (a, b) => totalCost(a) - totalCost(b),
              render: (_, p) => money(totalCost(p)),
            },
            {
              title: "Прибыль",
              align: "right",
              defaultSortOrder: "descend",
              sorter: (a, b) => a.profit - b.profit,
              render: (_, p) => (
                <b className={p.profit < 0 ? "negative" : ""}>
                  {money(p.profit)}
                </b>
              ),
            },
            {
              title: "Маржа, %",
              align: "right",
              sorter: (a, b) =>
                (a.margin ?? -Infinity) - (b.margin ?? -Infinity),
              render: (_, p) => (
                <span
                  className={
                    "change " +
                    (p.margin === null ? "" : p.margin < 0 ? "bad" : "good")
                  }
                >
                  {percent(p.margin)}
                </span>
              ),
            },
            {
              width: 40,
              render: () => <ChevronRight size={16} color="#8996ab" />,
            },
          ]}
        />
      )}
      <Drawer
        width="min(510px,100vw)"
        open={!!selected}
        onClose={() => select(undefined)}
        title="Экономика товара"
      >
        {selected && (
          <>
            <ProductName item={selected} />
            <Waterfall data={selected} />
            {selected.stopped && (
              <p>
                Выручка за предыдущий период ·{" "}
                {money(selected.previous.revenue)}
              </p>
            )}
            <p>
              Продано · {number(selected.units)} шт. · Маржинальность{" "}
              {percent(selected.margin)}
            </p>
            {Object.entries(selected.markets).map(([market, data]) => (
              <Details key={market} data={data} title={market} />
            ))}
          </>
        )}
      </Drawer>
    </article>
  );
}

export function MarketComparison({ products }: { products: Product[] }) {
  const { mobile, pagination, visible } = usePagination(products);
  return (
    <article className={styles.table}>
      <h2>Прибыль по площадкам</h2>
      {mobile ? (
        <div className={styles.mobile}>
          {visible.map((p) => (
            <section key={p.sku}>
              <ProductName item={p} />
              {Object.entries(p.markets).map(([m, v]) => (
                <div key={m}>
                  {m}
                  <b>{money(v.profit)}</b>
                </div>
              ))}
            </section>
          ))}
          <Pagination {...pagination} />
        </div>
      ) : (
        <Table<Product>
          pagination={pagination}
          rowKey="sku"
          dataSource={products}
          className={styles.desktop}
          scroll={{ x: 640 }}
          columns={[
            { title: "Товар", render: (_, p) => <ProductName item={p} /> },
            ...(["Ozon", "Wildberries"] as const).map((m) => ({
              title: m,
              align: "right" as const,
              sorter: (a: Product, b: Product) =>
                (a.markets[m]?.profit ?? 0) - (b.markets[m]?.profit ?? 0),
              render: (_: unknown, p: Product) =>
                p.markets[m] ? money(p.markets[m].profit) : "—",
            })),
          ]}
        />
      )}
    </article>
  );
}
