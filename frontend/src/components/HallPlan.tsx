import { Wrench } from "lucide-react";
import type { HallSeat } from "../api";
import { Screen } from "./SeatMap";

export type Place = Pick<HallSeat, "row" | "number" | "type" | "isBroken">;
export type Brush = "Standard" | "Vip" | "Broken";

export const brushes = {
  Standard: { name: "Оддӣ", look: "bg-seat-free text-on-seat-free" },
  Vip: { name: "VIP", look: "bg-seat-vip text-on-seat-vip" },
  Broken: {
    name: "Шикаста",
    look: "border border-border-strong bg-background text-on-seat-sold",
  },
};
export const brushOf = ({ type, isBroken }: Place): Brush => (isBroken ? "Broken" : type);

type Props = {
  rows: Place[][];
  brush: Brush;
  setBrush: (brush: Brush) => void;
  paint: (places: Place[]) => void;
};

export default function HallPlan({ rows, brush, setBrush, paint }: Props) {
  const cell =
    "inline-flex h-8 items-center justify-center rounded-xs text-label-sm tabular-nums hover:brightness-125 focus-visible:outline-offset-1 lg:aspect-square lg:h-auto";

  return (
    <section
      aria-label="Нақшаи зал"
      className="-mx-lg flex min-w-0 flex-col gap-xl border-y border-border bg-panel px-sm py-xl lg:mx-0 lg:rounded-lg lg:border-x lg:p-xl"
    >
      <div className="flex flex-col gap-md px-sm">
        <div role="group" aria-label="Намуди ҷой" className="flex flex-wrap gap-sm">
          {Object.entries(brushes).map(([key, { name, look }]) => (
            <button
              key={key}
              type="button"
              aria-pressed={brush === key}
              onClick={() => setBrush(key as Brush)}
              className={`inline-flex h-11 items-center gap-sm rounded-sm border px-md text-label-lg ${brush === key ? "border-primary" : "border-border-strong text-text-secondary hover:border-text-secondary"}`}
            >
              <span
                aria-hidden
                className={`inline-flex size-5 items-center justify-center rounded-xs ${look}`}
              >
                {key === "Broken" && <Wrench size={12} />}
              </span>
              {name}
            </button>
          ))}
        </div>
        <p className="text-body-md text-text-secondary">
          Намудро интихоб кунед ва ҷойро пахш кунед. Рақами қатор тамоми қаторро иваз мекунад
        </p>
      </div>
      <Screen />
      <div className="flex flex-col gap-[3px] overflow-x-auto py-xs lg:gap-xs">
        {rows.map((places, index) => (
          <div
            key={index}
            role="group"
            aria-label={`Қатор ${index + 1}`}
            style={{
              gridTemplateColumns: `minmax(16px, 28px) repeat(${places.length}, minmax(21px, 36px))`,
            }}
            className="grid items-center justify-center-safe gap-[3px] lg:gap-xs"
          >
            <button
              type="button"
              aria-label={`Тамоми қатори ${index + 1}: ${brushes[brush].name}`}
              onClick={() => paint(places)}
              className="sticky left-0 h-8 rounded-xs bg-panel text-label-sm text-text-secondary tabular-nums -outline-offset-2 hover:text-primary"
            >
              {index + 1}
            </button>
            {places.map((place) => {
              const kind = brushOf(place);
              return (
                <button
                  key={place.number}
                  type="button"
                  aria-label={`Ҷой ${place.number}, ${brushes[kind].name}`}
                  onClick={() => paint([place])}
                  className={`${cell} ${brushes[kind].look}`}
                >
                  {kind === "Broken" ? <Wrench size={14} aria-hidden /> : place.number}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
