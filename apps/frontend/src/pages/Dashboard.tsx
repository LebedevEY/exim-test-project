import type { Report } from "@expim/contracts";
import { Expenses } from "../widgets/Expenses";
import { Trend } from "../widgets/Trend";
import { Indicators } from "../widgets/Indicators";
import { Insights } from "../widgets/Insights";
export function Dashboard({
  data,
  open,
}: {
  data: Report;
  open: (sku?: string) => void;
}) {
  return (
    <>
      <Indicators {...data} showLosses={() => open()} />
      <Insights products={data.products} risks={data.insights} open={open} />
      <section className="charts">
        <Trend report={data} />
        <Expenses metrics={data.current} />
      </section>
    </>
  );
}
