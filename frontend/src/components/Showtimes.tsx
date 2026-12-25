import { useState } from "react";
import { Link } from "react-router";
import { getShowtimes, type Showtime } from "../api";
import { useLoad } from "../load";
import { dateOfMoment, timeOf } from "../time";
import Filters from "./Filters";
import Problem from "./Problem";

export const halls = { Standard: "Оддӣ", Vip: "VIP", ThreeD: "3D" };

export function priceOf({ basePrice, discountPercent }: Showtime) {
  return (Math.round(basePrice * (100 - discountPercent)) / 100).toLocaleString("ru");
}

export function Discount({ percent }: { percent: number }) {
  if (!percent) return null;
  return (
    <span className="rounded-xs bg-brand-red px-xs py-0.5 text-label-sm text-on-brand-red">
      −{percent}%
    </span>
  );
}

function ShowtimeCard({ showtime }: { showtime: Showtime }) {
  const { id, startsAt, hallName, hallType, discountPercent } = showtime;
  return (
    <Link
      to={`/showtimes/${id}`}
      className="flex h-full flex-col gap-xs rounded-sm border border-border-strong bg-surface-elevated p-sm hover:border-primary lg:p-md"
    >
      <span className="flex flex-wrap items-center justify-between gap-x-xs tabular-nums">
        <span className="text-title-md">{timeOf(startsAt)}</span>
        <Discount percent={discountPercent} />
      </span>
      <span
        className={`text-label-sm ${hallType === "Vip" ? "text-brand-red" : "text-text-secondary"}`}
      >
        {hallName}, {halls[hallType]}
      </span>
      <span className="text-label-lg tabular-nums">{priceOf(showtime)} сомонӣ</span>
    </Link>
  );
}

function ShowtimeList({ showtimes }: { showtimes: Showtime[] }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-sm lg:grid-cols-[repeat(auto-fill,140px)] lg:gap-md">
      {showtimes.map((showtime) => (
        <li key={showtime.id}>
          <ShowtimeCard showtime={showtime} />
        </li>
      ))}
    </ul>
  );
}

export default function Showtimes({ movieId, cityId }: { movieId: number; cityId?: number }) {
  const { data, error, retry } = useLoad(() => getShowtimes(cityId, movieId), [movieId, cityId]);
  const [cinema, setCinema] = useState("");
  const [chosenDay, setChosenDay] = useState("");

  if (error) return <Problem text={error} retry={retry} />;
  if (!data)
    return (
      <div
        role="status"
        aria-label="Бор мешавад"
        className="h-60 animate-pulse rounded-md bg-panel"
      />
    );
  if (!data.length)
    return <p className="text-body-lg text-text-secondary">Дар ин шаҳр ҳоло сеанс нест.</p>;

  const showtimes = data.filter(({ cinemaName }) => !cinema || cinemaName === cinema);
  const days = [...new Set(showtimes.map(({ startsAt }) => dateOfMoment(startsAt)))];
  const day = days.includes(chosenDay) ? chosenDay : days[0];
  const cinemas = [...new Set(data.map(({ cinemaName }) => cinemaName))].sort();
  const groups = cinemas
    .map((name) => ({
      name,
      list: showtimes.filter(
        ({ cinemaName, startsAt }) => cinemaName === name && dateOfMoment(startsAt) === day,
      ),
    }))
    .filter(({ list }) => list.length);

  return (
    <div className="flex min-w-0 flex-col gap-lg">
      <Filters
        days={days}
        day={day}
        chooseDay={setChosenDay}
        cinemas={cinemas}
        cinema={cinema}
        chooseCinema={setCinema}
      />
      {groups.map(({ name, list }) => (
        <div
          key={name}
          className="flex flex-col gap-md rounded-md border border-border bg-panel p-md lg:p-lg"
        >
          <h3 className="text-title-md">{name}</h3>
          <ShowtimeList showtimes={list} />
        </div>
      ))}
    </div>
  );
}
