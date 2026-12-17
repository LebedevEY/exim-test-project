import { useSyncExternalStore } from "react";
import { useSearchParams } from "react-router-dom";
const query = "(max-width:760px)";
function subscribe(notify: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}
const pageSize = 20;
export function usePagination<T>(items: T[]) {
  const mobile = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
  );
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page"));
  const current =
    Number.isInteger(page) && page > 0
      ? Math.min(page, Math.max(1, Math.ceil(items.length / pageSize)))
      : 1;
  const pagination = {
    pageSize,
    total: items.length,
    current,
    showSizeChanger: false,
    hideOnSinglePage: true,
    onChange: (n: number) => {
      const next = new URLSearchParams(params);
      if (n > 1) next.set("page", String(n));
      else next.delete("page");
      setParams(next);
    },
  };
  return {
    mobile,
    pagination,
    visible: mobile
      ? items.slice((current - 1) * pageSize, current * pageSize)
      : items,
  };
}
