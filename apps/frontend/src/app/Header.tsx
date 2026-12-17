import styles from "./Header.module.css";
import { Popover } from "antd";
import {
  CircleHelp,
  LayoutDashboard,
  Package,
  Store,
  ChartPie,
} from "lucide-react";
import { NavLink, useSearchParams } from "react-router-dom";
export const pages = [
  ["dashboard", "Обзор", LayoutDashboard],
  ["products", "Товары", Package],
  ["marketplaces", "Маркетплейсы", Store],
  ["expenses", "Расходы", ChartPie],
] as const;
export function Header() {
  const [params] = useSearchParams();
  const shared = new URLSearchParams(params);
  for (const key of ["filter", "q", "category", "page"]) shared.delete(key);
  return (
    <header className={styles.shell}>
      <div className="wrap">
        <div className={styles.brand}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="#608aff">
            <path d="M1 5h30l-5 6H1zM1 14h23l-5 6H1zM1 23h17l-5 6H1z" />
          </svg>
          EXPIM <small>Analytics</small>
        </div>
        <nav>
          {pages.map(([slug, title, Icon]) => (
            <NavLink
              key={slug}
              to={{ pathname: "/" + slug, search: shared.toString() }}
            >
              <Icon size={17} />
              {title}
            </NavLink>
          ))}
        </nav>
        <Popover
          trigger="click"
          title="О показателях"
          content={
            <div style={{ maxWidth: 290 }}>
              Изменения рассчитаны к предыдущему периоду той же длины.
              Маржинальная прибыль равна выручке после возвратов за вычетом
              себестоимости, комиссий, логистики, рекламы и прочих расходов.
              Нажмите на товар для детализации.
            </div>
          }
        >
          <button className={styles.help} aria-label="Справка">
            <CircleHelp size={21} />
          </button>
        </Popover>
        <span className={styles.demo}>Демо</span>
      </div>
    </header>
  );
}
