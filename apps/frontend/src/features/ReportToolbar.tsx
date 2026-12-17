import styles from "./ReportToolbar.module.css";
import { useState } from "react";
import { message } from "antd";
import { Button, Dropdown, Select } from "antd";
import { ChevronDown, Download, Store } from "lucide-react";
import type { Product, Report } from "@expim/contracts";
import type { Update } from "../entities/report";
import { Period } from "./Period";
import { download } from "./export";
import { shortDate } from "../shared/format";
interface ToolbarProps {
  title: string;
  data?: Report;
  market: string;
  start: string;
  end: string;
  latest: string;
  update: Update;
  rows?: Product[];
  showMarket: boolean;
}
export function ReportToolbar({
  title,
  data,
  market,
  start,
  end,
  latest,
  update,
  rows,
  showMarket,
}: ToolbarProps) {
  const [busy, setBusy] = useState(false);
  const [api, holder] = message.useMessage();
  const products = data?.products ?? [];
  return (
    <div className={styles.toolbar}>
      {holder}
      <div className={styles.heading}>
        <h1>{title}</h1>
        {data?.coverage.previousPeriodComplete && (
          <small>
            Сравнение с {shortDate(data.previousDays[0].date)} —{" "}
            {shortDate(data.previousDays.at(-1)!.date)}
          </small>
        )}
      </div>
      {showMarket && (
        <Select
          aria-label="Маркетплейс"
          value={market}
          onChange={(market) => update({ market })}
          prefix={<Store size={16} />}
          suffixIcon={<ChevronDown size={15} />}
          options={["", "Ozon", "Wildberries"].map((value) => ({
            value,
            label: value || "Все маркетплейсы",
          }))}
        />
      )}
      <Period start={start} end={end} latest={latest} update={update} />
      <Dropdown
        trigger={["click"]}
        disabled={!products.length}
        menu={{
          items: ["xlsx", "csv"].map((format) => ({
            type: "group" as const,
            label: format === "xlsx" ? "Excel · XLSX" : "CSV · UTF-8",
            children: [
              ...(rows
                ? [
                    {
                      key: format + "-selection",
                      label: "Текущая выборка · " + rows.length,
                      disabled: !rows.length,
                    },
                  ]
                : []),
              {
                key: format + "-all",
                label: "Полный отчёт · " + products.length,
              },
            ],
          })),
          onClick: async ({ key }) => {
            const selection = key.endsWith("selection");
            setBusy(true);
            try {
              await download(
                selection && rows ? rows : products,
                { start, end, market, selection },
                key.startsWith("csv") ? "csv" : "xlsx",
              );
            } catch {
              api.error("Не удалось создать файл. Повторите выгрузку.");
            } finally {
              setBusy(false);
            }
          },
        }}
      >
        <Button loading={busy} type="primary" icon={<Download size={16} />}>
          Экспорт
        </Button>
      </Dropdown>
    </div>
  );
}
