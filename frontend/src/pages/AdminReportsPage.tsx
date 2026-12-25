import type { ReactNode } from "react";
import {
  get,
  getAll,
  serverNow,
  type CashierSales,
  type Movie,
  type Occupancy,
  type Revenue,
  type TopMovie,
} from "../api";
import { waiting } from "../components/AdminCinema";
import Period, { CinemaFilter, useFilter } from "../components/Period";
import Poster from "../components/Poster";
import Problem from "../components/Problem";
import RevenueChart from "../components/RevenueChart";
import { money } from "../components/TicketPaper";
import { useLoad } from "../load";
import { isSuper } from "../people";
import { chip, chosen, other } from "../styles";
import { addDays, isoOf } from "../time";
import { useUser } from "../user";

const periods = [7, 30, 90];

type Props = { title: string; empty: string; has: boolean; children: ReactNode };

function Part({ title, empty, has, children }: Props) {
  return (
    <section className="flex flex-col gap-xl">
      <h2 className="text-title-lg lg:text-headline-md">{title}</h2>
      {has ? children : <p className="text-body-lg text-text-secondary">{empty}</p>}
    </section>
  );
}

export default function AdminReportsPage() {
  const me = useUser()!;
  const { params, filter } = useFilter();
  const today = isoOf(new Date(serverNow()).toISOString());
  const to = params.get("to") || today;
  const from = params.get("from") || addDays(to, -29);
  const cinema = params.get("cinema") ?? "";

  const { data, error, loading, retry } = useLoad(() => {
    const query = `?${new URLSearchParams({ from, to, ...(cinema && { cinemaId: cinema }) })}`;
    return Promise.all([
      get<Revenue>(`reports/revenue${query}`),
      get<TopMovie[]>(`reports/top-movies${query}`),
      get<Occupancy[]>(`reports/occupancy${query}`),
      get<CashierSales[]>(`reports/cashiers${query}`),
      getAll<Movie>("movies"),
    ]);
  }, [from, to, cinema]);

  const [revenue, films, rooms, cashiers, movies] = data ?? [];

  return (
    <main className="flex w-full max-w-[1200px] flex-col gap-2xl px-lg py-xl lg:px-3xl lg:py-2xl">
      <h1 className="text-display-lg-mobile lg:text-headline-lg">Ҳисоботҳо</h1>
      <Period from={from} to={to}>
        <CinemaFilter />
        <div role="group" aria-label="Давра" className="flex gap-sm max-sm:w-full max-sm:*:grow">
          {periods.map((days) => {
            const start = addDays(today, 1 - days);
            const active = to === today && from === start;
            return (
              <button
                key={days}
                type="button"
                aria-pressed={active}
                onClick={() => filter({ from: start, to: today })}
                className={`${chip} h-12! px-lg ${active ? chosen : other}`}
              >
                {days} рӯз
              </button>
            );
          })}
        </div>
      </Period>
      {error ? (
        <Problem text={error} retry={retry} />
      ) : !revenue || !films || !rooms || !cashiers || !movies ? (
        waiting
      ) : (
        <div
          aria-busy={loading}
          className={`flex flex-col gap-3xl lg:gap-4xl ${loading ? "opacity-50" : ""}`}
        >
          <section className="flex flex-col gap-xl">
            <dl className="flex flex-col gap-lg tabular-nums sm:flex-row sm:items-end sm:gap-4xl [&_dt]:text-body-md [&_dt]:text-text-secondary">
              <div>
                <dt>Даромад</dt>
                <dd className="text-[40px] leading-[1.2] font-bold tracking-tight lg:text-[64px]">
                  {money(revenue.net)}
                </dd>
              </div>
              <div className="flex gap-2xl lg:gap-4xl lg:pb-sm">
                <div>
                  <dt>Пардохт шуд</dt>
                  <dd className="text-title-lg lg:text-headline-md">{money(revenue.paid)}</dd>
                </div>
                <div>
                  <dt>Баргашт</dt>
                  <dd className="text-title-lg lg:text-headline-md">{money(revenue.refunded)}</dd>
                </div>
              </div>
            </dl>
            <RevenueChart key={`${from} ${to} ${cinema}`} revenue={revenue} />
          </section>

          <Part title="Филмҳои беҳтарин" empty="Дар ин давра билет нест" has={films.length > 0}>
            <ol className="grid gap-x-4xl gap-y-lg md:grid-cols-2">
              {films.map(({ movieId, title, ticketsSold, revenue }) => (
                <li key={movieId} className="flex items-center gap-lg tabular-nums">
                  <span
                    aria-hidden
                    className="h-21 w-14 shrink-0 overflow-hidden rounded-sm bg-surface-elevated *:text-label-sm *:wrap-anywhere [&>div]:p-xs"
                  >
                    <Poster
                      movie={movies.find(({ id }) => id === movieId) ?? { title, posterUrl: null }}
                    />
                  </span>
                  <div className="min-w-0 grow">
                    <h3 className="text-title-md wrap-anywhere">{title}</h3>
                    <p className="text-body-md text-text-secondary">{money(revenue)}</p>
                  </div>
                  <p className="shrink-0 text-right">
                    <span className="block text-[32px] leading-none font-bold">{ticketsSold}</span>
                    <span className="text-label-sm text-text-secondary">билет</span>
                  </p>
                </li>
              ))}
            </ol>
          </Part>

          <Part title="Пуршавии залҳо" empty="Дар ин давра сеанс нест" has={rooms.length > 0}>
            <ul className="grid gap-x-4xl gap-y-xl md:grid-cols-2">
              {rooms.map((room) => (
                <li key={room.hallId} className="flex flex-col gap-sm tabular-nums">
                  <div className="flex items-end justify-between gap-lg">
                    <div className="min-w-0">
                      <h3 className="text-title-md wrap-anywhere">{room.hallName}</h3>
                      {isSuper(me) && !cinema && (
                        <p className="text-body-md text-text-secondary">{room.cinemaName}</p>
                      )}
                    </div>
                    <p className="shrink-0 text-[32px] leading-none font-bold">
                      {room.percent.toLocaleString("ru")}%
                    </p>
                  </div>
                  <span
                    aria-hidden
                    className="h-2 overflow-hidden rounded-full bg-surface-elevated"
                  >
                    <span
                      className="block h-full bg-turquoise"
                      style={{ width: `${room.percent}%` }}
                    />
                  </span>
                  <p className="text-body-md text-text-secondary">
                    {room.soldSeats.toLocaleString("ru")} аз {room.totalSeats.toLocaleString("ru")}{" "}
                    ҷой, {room.showtimes} сеанс
                  </p>
                </li>
              ))}
            </ul>
          </Part>

          <Part title="Кассирҳо" empty="Дар ин давра касса кор накард" has={cashiers.length > 0}>
            <ul className="grid gap-x-4xl gap-y-xl md:grid-cols-2">
              {cashiers.map(({ cashierUserId, fullName, bookings, net }) => (
                <li
                  key={cashierUserId}
                  className="flex items-end justify-between gap-lg tabular-nums"
                >
                  <div className="min-w-0">
                    <h3 className="text-title-md wrap-anywhere">{fullName}</h3>
                    <p className="text-body-md text-text-secondary">{bookings} фурӯш</p>
                  </div>
                  <p className="shrink-0 text-headline-md">{money(net)}</p>
                </li>
              ))}
            </ul>
          </Part>
        </div>
      )}
    </main>
  );
}
