import { Check, Clock, Wrench, X } from "lucide-react";
import type { ReactNode } from "react";
import type { Seat, SeatPlan } from "../api";
import { isFull, type News } from "../seats";

export const states = {
  Free: "озод",
  Held: "бандшуда",
  Sold: "фурӯхташуда",
  Broken: "шикаста",
};
const looks = {
  Held: "bg-seat-held text-on-seat-held",
  Sold: "bg-seat-sold text-on-seat-sold",
  Broken: "border border-border bg-background text-on-seat-sold",
};
const icons = { Held: Clock, Sold: X, Broken: Wrench };

function Sign({ look, icon, children }: { look: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-sm">
      <span
        aria-hidden
        className={`inline-flex size-5 items-center justify-center rounded-xs ${look}`}
      >
        {icon}
      </span>
      {children}
    </li>
  );
}

export function Screen() {
  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col items-center gap-sm px-sm">
      <svg viewBox="0 0 600 28" fill="none" aria-hidden className="w-full text-border-strong">
        <path
          d="M16 24 C 180 4, 420 4, 584 24"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-label-sm text-text-secondary">Экран</span>
    </div>
  );
}

type Props = { plan: SeatPlan; chosen: Seat[]; news?: News; toggle: (seat: Seat) => void };

export default function SeatMap({ plan, chosen, news, toggle }: Props) {
  const rows = Array.from({ length: plan.rowsCount }, (_, index) =>
    plan.seats.filter(({ row }) => row === index + 1),
  );
  const isVip = (row?: Seat[]) => !!row?.length && row.every(({ type }) => type === "Vip");
  const full = isFull(plan);
  const count = (state: Seat["state"]) => plan.seats.filter((seat) => seat.state === state).length;
  const standard = plan.seats.find(({ type }) => type === "Standard");
  const vip = plan.seats.find(({ type }) => type === "Vip");

  return (
    <section
      aria-label="Нақшаи зал"
      className="-mx-lg flex min-w-0 flex-col gap-xl border-y border-border bg-panel px-sm py-xl lg:mx-0 lg:gap-2xl lg:rounded-lg lg:border-x lg:p-2xl"
    >
      <Screen />

      <div className="flex flex-col gap-[3px] overflow-x-auto py-xs lg:gap-sm lg:pr-xl">
        {rows.map((seats, index) => (
          <div
            key={index}
            role="group"
            aria-label={`Қатор ${index + 1}`}
            style={{
              gridTemplateColumns: `16px repeat(${plan.seatsPerRow}, minmax(21px, 40px))`,
            }}
            className={`grid items-center justify-center-safe gap-[3px] lg:gap-sm ${index && isVip(seats) && !isVip(rows[index - 1]) ? "pt-sm" : ""}`}
          >
            <span
              aria-hidden
              className={`text-right text-label-sm tabular-nums ${isVip(seats) ? "text-seat-vip" : "text-text-secondary"}`}
            >
              {index + 1}
            </span>
            {seats.map((seat) => {
              const picked = chosen.includes(seat);
              const Icon = seat.state === "Free" ? picked && Check : icons[seat.state];
              const look =
                seat.state !== "Free"
                  ? looks[seat.state]
                  : picked
                    ? "bg-amber text-on-amber"
                    : `hover:brightness-125 ${seat.type === "Vip" ? "bg-seat-vip text-on-seat-vip" : "bg-seat-free text-on-seat-free"}`;
              return (
                <button
                  key={seat.seatId}
                  type="button"
                  disabled={seat.state !== "Free"}
                  aria-pressed={picked}
                  aria-label={`Ҷой ${seat.number}${seat.type === "Vip" ? ", VIP" : ""}, ${seat.price.toLocaleString("ru")} сомонӣ, ${picked ? "интихобшуда" : states[seat.state]}`}
                  onClick={() => toggle(seat)}
                  style={{ gridColumn: seat.number + 1 }}
                  className={`inline-flex h-8 items-center justify-center rounded-xs text-label-sm tabular-nums focus-visible:outline-offset-1 lg:aspect-square lg:h-auto ${look} ${news?.ids.includes(seat.seatId) ? "seat-news" : ""}`}
                >
                  {Icon ? <Icon size={16} aria-hidden /> : seat.number}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <ul className="flex flex-wrap justify-center gap-x-xl gap-y-md border-t border-border px-sm pt-lg text-body-md tabular-nums">
        {!full && standard && (
          <Sign look="bg-seat-free">Озод, {standard.price.toLocaleString("ru")} сомонӣ</Sign>
        )}
        {!full && vip && (
          <Sign look="bg-seat-vip">VIP, {vip.price.toLocaleString("ru")} сомонӣ</Sign>
        )}
        {!full && (
          <Sign look="bg-amber text-on-amber" icon={<Check size={14} />}>
            Интихобшуда
          </Sign>
        )}
        {(!full || count("Held") > 0) && (
          <Sign look={looks.Held} icon={<Clock size={14} />}>
            Бандшуда
          </Sign>
        )}
        <Sign look={looks.Sold} icon={<X size={14} />}>
          Фурӯхташуда{full && ` (${count("Sold")}/${plan.seats.length})`}
        </Sign>
        {count("Broken") > 0 && (
          <Sign look={looks.Broken} icon={<Wrench size={12} />}>
            Шикаста
          </Sign>
        )}
      </ul>
    </section>
  );
}
