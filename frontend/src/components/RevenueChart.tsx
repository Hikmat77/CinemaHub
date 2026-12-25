import { useState, type PointerEvent } from "react";
import type { Revenue } from "../api";
import { addDays, dateOf } from "../time";
import { money } from "./TicketPaper";

const maxBars = 92;

function barsOf({ from, to, days }: Revenue) {
  const sums = new Map<string, number>();
  for (let date = from; date <= to; date = addDays(date, 1)) sums.set(date, 0);
  for (const { date, net } of days) sums.set(date, net);
  if (sums.size <= maxBars) return [...sums].map(([date, net]) => ({ name: dateOf(date), net }));
  const months = new Map<string, number>();
  for (const [date, net] of sums) {
    const month = date.slice(0, 7);
    months.set(month, (months.get(month) ?? 0) + net);
  }
  return [...months].map(([month, net]) => ({ name: dateOf(month), net }));
}

export default function RevenueChart({ revenue }: { revenue: Revenue }) {
  const [active, setActive] = useState<number | null>(null);
  const bars = barsOf(revenue);
  const top = Math.max(...bars.map(({ net }) => net));
  const best = bars.findIndex(({ net }) => net === top);
  const shown = bars[active ?? best] ?? bars[best];

  function point({ currentTarget, clientX }: PointerEvent) {
    const { left, width } = currentTarget.getBoundingClientRect();
    const index = Math.floor(((clientX - left) / width) * bars.length);
    setActive(Math.min(Math.max(index, 0), bars.length - 1));
  }

  if (!top) return null;
  return (
    <figure className="flex flex-col gap-md tabular-nums">
      <figcaption aria-hidden className="text-body-lg text-text-secondary">
        {active === null && "Беҳтарин: "}
        {shown.name}, <span className="text-title-md text-primary">{money(shown.net)}</span>
      </figcaption>
      <div
        aria-hidden
        onPointerDown={point}
        onPointerMove={point}
        onPointerLeave={() => setActive(null)}
        className="flex h-[180px] touch-pan-y items-end border-b border-border-strong lg:h-[240px]"
      >
        {bars.map(({ name, net }, index) => (
          <span key={name} className="flex h-full min-w-0 grow basis-0 items-end px-px">
            <span
              className={`mx-auto block w-full max-w-12 rounded-t-xs ${index === (active ?? best) ? "bg-primary" : "bg-seat-free"}`}
              style={{ height: `${(net / top) * 100}%` }}
            />
          </span>
        ))}
      </div>
      <div aria-hidden className="flex justify-between text-body-md text-text-secondary">
        <span>{bars[0].name}</span>
        {bars.length > 1 && <span>{bars.at(-1)!.name}</span>}
      </div>
      <table className="sr-only">
        <caption>Даромад</caption>
        <tbody>
          {bars.map(({ name, net }) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{money(net)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
