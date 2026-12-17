import { Ranking } from "../pages/Ranking";
import { Alert, Button, Empty, Skeleton } from "antd";
import { ReportToolbar } from "../features/ReportToolbar";
import {
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import dayjs from "dayjs";
import { Header, pages } from "./Header";
import {
  useCoverage,
  useAnalyticsReport,
  filterProducts,
  type Update,
} from "../entities/report";

import { Dashboard } from "../pages/Dashboard";
import { Markets } from "../pages/Markets";
import { Costs } from "../pages/Costs";
import { Products } from "../widgets/Products";
import { money } from "../shared/format";

function Failure({ retry }: { retry: () => void }) {
  return (
    <Alert
      type="error"
      message="Не удалось загрузить данные"
      action={<Button onClick={retry}>Повторить</Button>}
    />
  );
}
export function App() {
  const { pathname, search } = useLocation();
  const page = pages.find(([slug]) => pathname === "/" + slug);
  const latest = useCoverage();
  if (!page) return <Navigate replace to={"/dashboard" + search} />;
  return (
    <>
      <Header />
      <main className="wrap">
        {latest.isError ? (
          <Failure retry={latest.refetch} />
        ) : !latest.data ? (
          <Skeleton active />
        ) : !latest.data.date ? (
          <Empty description="Нет данных для отчёта" />
        ) : (
          <Workspace latest={latest.data.date} page={page} />
        )}
      </main>
    </>
  );
}
function Workspace({
  latest,
  page,
}: {
  latest: string;
  page: (typeof pages)[number];
}) {
  const [slug, title] = page;
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const update: Update = (values, replace = false) => {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [k, v] of Object.entries(values))
      if (v) next.set(k, v);
      else next.delete(k);
    setParams(next, { replace });
  };
  const end = params.get("end") || latest;
  const start =
    params.get("start") || dayjs(end).subtract(29, "day").format("YYYY-MM-DD");
  const market = slug === "marketplaces" ? "" : params.get("market") || "";
  const query = new URLSearchParams({ start, end });
  if (market) query.set("market", market);
  const valid =
    [start, end].every(
      (d) =>
        /^\d{4}-\d{2}-\d{2}$/.test(d) && dayjs(d).format("YYYY-MM-DD") === d,
    ) &&
    start <= end &&
    end <= latest &&
    dayjs(end).diff(dayjs(start), "day") < 90 &&
    ["", "Ozon", "Wildberries"].includes(market);
  const { data, isError, refetch } = useAnalyticsReport(query, valid);
  if (!valid)
    return (
      <Alert
        type="warning"
        message="Проверьте даты и площадку в ссылке"
        action={<Button onClick={() => setParams({})}>Сбросить фильтры</Button>}
      />
    );
  const showTable = slug === "products" || slug === "dashboard";
  const products = data?.products ?? [];
  const rows = showTable ? filterProducts(products, params) : products;
  const open = (sku?: string) =>
    navigate(
      "/products?" +
        query +
        "&" +
        new URLSearchParams(sku ? { q: sku } : { filter: "loss" }),
    );
  return (
    <>
      <ReportToolbar
        data={data}
        title={slug === "dashboard" ? "Аналитика продаж" : title}
        market={market}
        start={start}
        end={end}
        latest={latest}
        update={update}
        rows={showTable ? rows : undefined}
        showMarket={slug !== "marketplaces"}
      />
      {isError ? (
        <Failure retry={refetch} />
      ) : !data ? (
        <Skeleton active />
      ) : (
        <>
          {!data.coverage.previousPeriodComplete && products.length > 0 && (
            <Alert
              type="warning"
              showIcon
              message={
                data.coverage.currentPeriodComplete
                  ? "Недостаточно истории для сравнения с предыдущим периодом"
                  : "История за выбранный период неполная. Итоги включают только доступные операции."
              }
            />
          )}
          {data.unallocated !== 0 && (
            <Alert
              type="warning"
              message={
                "Вне расчёта по SKU · не распределено " +
                money(data.unallocated)
              }
            />
          )}
          {!products.length ? (
            <Empty description="За выбранный период операций нет" />
          ) : (
            <>
              {slug === "dashboard" && <Dashboard data={data} open={open} />}
              {slug === "products" && <Ranking rows={rows} open={open} />}
              {slug === "marketplaces" && <Markets data={data} />}
              {slug === "expenses" && <Costs data={data} />}
              {showTable && (
                <Products rows={rows} products={products} update={update} />
              )}
            </>
          )}
        </>
      )}
      <footer>
        EXPIM · Последняя операция {dayjs(latest).format("DD.MM.YYYY")}
      </footer>
    </>
  );
}
