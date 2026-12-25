import type { ReactNode } from "react";
import { dayParts } from "../time";
import Calendar from "./Calendar";

type Props = {
  days: string[];
  day: string;
  chooseDay: (day: string) => void;
  cinemas: string[];
  cinema: string;
  chooseCinema: (cinema: string) => void;
  children?: ReactNode;
};

export default function Filters(props: Props) {
  const { days, day, chooseDay, cinemas, cinema, chooseCinema, children } = props;
  const { weekday, number, month } = dayParts(day);
  return (
    <div className="flex min-h-11 flex-wrap items-center justify-between gap-md">
      <div className="flex flex-wrap items-center gap-md">
        <p aria-live="polite" className="text-title-lg">
          {weekday}, {number} {month}
        </p>
        {days.length > 1 && <Calendar days={days} day={day} choose={chooseDay} />}
      </div>
      <div className="flex flex-wrap items-center gap-sm">
        {cinemas.length > 1 && (
          <select
            aria-label="Кинотеатр"
            value={cinema}
            onChange={(event) => chooseCinema(event.target.value)}
            className="h-11 shrink-0 rounded-sm border border-border bg-panel px-md text-body-md"
          >
            <option value="">Ҳамаи кинотеатрҳо</option>
            {cinemas.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        )}
        {children}
      </div>
    </div>
  );
}
