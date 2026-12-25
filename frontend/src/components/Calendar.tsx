import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { dayParts, shortDays } from "../time";

const arrow =
  "inline-flex size-11 items-center justify-center rounded-sm hover:bg-surface-elevated disabled:invisible";

type Props = { days: string[]; day: string; choose: (day: string) => void };

export default function Calendar({ days, day, choose }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(day.slice(3));
  useEffect(() => setShown(day.slice(3)), [day]);

  const months = [...new Set(days.map((date) => date.slice(3)))];
  const index = Math.max(months.indexOf(shown), 0);
  const current = months[index];
  const [month, year] = current.split(".").map(Number);
  const before = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const dates = Array.from(
    { length },
    (_, position) => `${String(position + 1).padStart(2, "0")}.${current}`,
  );
  const weekOf = (position: number) => Math.floor((before + position) / 7);
  const weeks = new Set(
    dates.flatMap((date, position) => (days.includes(date) ? [weekOf(position)] : [])),
  );

  return (
    <>
      <button
        type="button"
        popoverTarget="days"
        className="inline-flex h-11 items-center gap-sm rounded-sm border border-border-strong bg-surface-elevated px-md text-label-lg hover:border-text-secondary"
      >
        <CalendarDays size={18} />
        Рӯзҳои дигар
        <ChevronDown size={18} />
      </button>
      <div
        ref={panel}
        id="days"
        popover="auto"
        className="days-panel m-auto w-[340px] max-w-[calc(100vw-32px)] rounded-md border border-border-strong bg-panel p-md text-primary"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label="Моҳи пештара"
            disabled={index === 0}
            onClick={() => setShown(months[index - 1])}
            className={arrow}
          >
            <ChevronLeft size={20} />
          </button>
          <p aria-live="polite" className="text-title-md first-letter:uppercase">
            {dayParts(`01.${current}`).month} {year}
          </p>
          <button
            type="button"
            aria-label="Моҳи оянда"
            disabled={index === months.length - 1}
            onClick={() => setShown(months[index + 1])}
            className={arrow}
          >
            <ChevronRight size={20} />
          </button>
        </div>
        <div role="group" aria-label="Рӯз" className="mt-sm grid grid-cols-7 gap-xs text-center">
          {shortDays.map((name) => (
            <span key={name} aria-hidden className="py-xs text-label-sm text-text-secondary">
              {name}
            </span>
          ))}
          {dates.map((date, position) => {
            if (!weeks.has(weekOf(position))) return null;
            const { weekday, number, month } = dayParts(date);
            return (
              <button
                key={date}
                type="button"
                aria-label={`${weekday}, ${number} ${month}`}
                aria-pressed={date === day}
                disabled={!days.includes(date)}
                onClick={() => {
                  choose(date);
                  panel.current?.hidePopover();
                }}
                style={{ gridColumnStart: ((before + position) % 7) + 1 }}
                className={`h-11 rounded-sm border text-label-lg tabular-nums disabled:bg-transparent disabled:text-text-secondary/50 ${date === day ? "border-primary bg-primary text-on-primary" : "bg-surface-elevated hover:border-text-secondary"} ${weekday === "Имрӯз" ? "border-text-secondary" : "border-transparent"}`}
              >
                {number}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
