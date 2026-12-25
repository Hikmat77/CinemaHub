import { MapPin } from "lucide-react";
import { Link } from "react-router";
import type { Room, RoomOption, Showtime } from "../api";
import { white } from "../styles";
import { dayOf } from "../time";
import { Pass } from "./Stage";

type Props = {
  room: Room;
  option: RoomOption;
  showtime?: Showtime;
  open: boolean;
  userId: number;
};

export default function Booked({ room, option, showtime, open, userId }: Props) {
  const me = room.members.find((member) => member.userId === userId);
  const active = open && room.status === "Booking";
  return (
    <div className="grid gap-2xl lg:grid-cols-2 lg:gap-4xl">
      <section className="flex flex-col items-start gap-lg">
        <div className="flex flex-col gap-xs">
          <p className="text-label-lg text-text-secondary">Филми интихобшуда</p>
          <h2 className="text-display-lg-mobile wrap-anywhere lg:text-display-lg">
            {option.movieTitle}
          </h2>
          <p className="flex items-center gap-xs text-body-lg tabular-nums">
            <MapPin size={16} aria-hidden className="text-text-secondary" />
            {option.cinemaName}, {dayOf(option.startsAt)}
          </p>
        </div>
        {showtime && <Pass showtime={showtime} room={active ? room.id : undefined} />}
        {active && !me?.hasSeats && (
          <Link to={`/showtimes/${option.showtimeId}?room=${room.id}`} className={white}>
            Интихоби ҷой
          </Link>
        )}
        {!open && <p className="text-label-lg text-brand-red">Ин сеанс дигар дастрас нест</p>}
      </section>
      <section className="flex flex-col gap-lg rounded-lg border border-border bg-panel/85 p-lg lg:p-xl">
        <h2 className="text-title-lg lg:text-headline-md">Кӣ ҷой гирифт</h2>
        <ul className="flex flex-col divide-y divide-border">
          {room.members.map(({ userId: id, fullName, hasSeats, hasPaid, seats }) => (
            <li
              key={id}
              className="flex flex-col py-md gap-x-lg gap-y-0.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <span
                  className={`text-title-lg wrap-anywhere ${hasSeats ? "" : "text-text-secondary"}`}
                >
                  {fullName}
                </span>
                <span className="text-body-md text-text-secondary">
                  {hasSeats ? seats.join("; ") : "Ҳоло ҷой нагирифтааст"}
                </span>
              </div>
              {hasSeats && (
                <span className={`shrink-0 text-label-lg ${hasPaid ? "" : "text-amber"}`}>
                  {hasPaid ? "Пардохт шуд" : "Пардохт нашудааст"}
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
