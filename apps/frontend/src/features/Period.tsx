import { Button, Popover } from "antd";
import { CalendarDays, ChevronDown } from "lucide-react";
import { useState } from "react";
import dayjs from "dayjs";
import type { Update } from "../entities/report";
import styles from "./Period.module.css";

export function Period({
  start,
  end,
  latest,
  update,
}: {
  start: string;
  end: string;
  latest: string;
  update: Update;
}) {
  const [open, toggle] = useState(false);
  const [from, setFrom] = useState(start),
    [to, setTo] = useState(end);
  const length = dayjs(to).diff(dayjs(from), "day") + 1;
  const valid = length > 0 && length <= 90 && to <= latest;
  function apply(start: string, end: string) {
    update({ start, end });
    toggle(false);
  }
  return (
    <Popover
      trigger="click"
      placement="bottomRight"
      open={open}
      onOpenChange={(v) => {
        toggle(v);
        setFrom(start);
        setTo(end);
      }}
      content={
        <div className={styles.range}>
          <b>Период отчёта</b>
          <div>
            {[7, 14, 30, 60, 90].map((n) => (
              <Button
                key={n}
                size="small"
                onClick={() =>
                  apply(
                    dayjs(latest)
                      .subtract(n - 1, "day")
                      .format("YYYY-MM-DD"),
                    latest,
                  )
                }
              >
                {n} дн.
              </Button>
            ))}
          </div>
          <label>
            Начало
            <input
              type="date"
              value={from}
              max={latest}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label>
            Конец
            <input
              type="date"
              value={to}
              max={latest}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
          <small>
            {valid
              ? "До 90 дней включительно"
              : "Выберите от 1 до 90 дней в пределах доступных дат"}
          </small>
          <Button
            type="primary"
            disabled={!valid}
            onClick={() => apply(from, to)}
          >
            Применить
          </Button>
        </div>
      }
    >
      <Button icon={<CalendarDays size={16} />}>
        {dayjs(start).format(
          start.slice(0, 4) === end.slice(0, 4) ? "D MMM" : "D MMM YYYY",
        )}{" "}
        — {dayjs(end).format("D MMM YYYY")}
        <ChevronDown size={15} />
      </Button>
    </Popover>
  );
}
