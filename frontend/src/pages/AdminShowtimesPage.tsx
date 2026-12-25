import { ChevronLeft, ChevronRight, Pencil } from "lucide-react";
import { useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import { getAll, serverNow, type Cinema, type Showtime } from "../api";
import AdminCinema, { waiting } from "../components/AdminCinema";
import CancelShowtime from "../components/CancelShowtime";
import Problem from "../components/Problem";
import ShowtimeForm from "../components/ShowtimeForm";
import { Discount, halls, priceOf } from "../components/Showtimes";
import SwipeButton from "../components/SwipeButton";
import { useLoad } from "../load";
import {
  action,
  actionIcon,
  actionText,
  arrow,
  control,
  sliding,
  swipeRow,
  white,
} from "../styles";
import { useSwipe } from "../swipe";
import { addDays, dateOf, dayParts, isoOf, timeOf } from "../time";

function List({ cinema, date }: { cinema: Cinema; date: string }) {
  const adding = (useLocation().state as { adding?: boolean } | null)?.adding;
  const [params, setParams] = useSearchParams();
  const { data, error, loading, retry } = useLoad(
    () => getAll<Showtime>(`showtimes?cinemaId=${cinema.id}&date=${date}`),
    [cinema.id, date],
  );
  const swipe = useSwipe();
  const [form, setForm] = useState<Showtime | "new" | null>(adding ? "new" : null);
  const [cancelling, setCancelling] = useState<Showtime | null>(null);
  const now = serverNow();
  const today = isoOf(new Date(now).toISOString());

  function go(next: string) {
    const search = new URLSearchParams(params);
    search.set("date", next);
    setParams(search, { replace: true });
  }

  function askCancel(showtime: Showtime) {
    swipe.close();
    setCancelling(showtime);
  }

  const { weekday, number, month } = dayParts(dateOf(date));

  return (
    <>
      <div className="flex flex-col gap-lg sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-sm">
          <button
            type="button"
            aria-label="Рӯзи пештара"
            onClick={() => go(addDays(date, -1))}
            className={arrow}
          >
            <ChevronLeft size={20} />
          </button>
          <input
            type="date"
            aria-label="Сана"
            value={date}
            onChange={(event) => event.target.value && go(event.target.value)}
            className={`${control} grow`}
          />
          <button
            type="button"
            aria-label="Рӯзи оянда"
            onClick={() => go(addDays(date, 1))}
            className={arrow}
          >
            <ChevronRight size={20} />
          </button>
        </div>
        <button type="button" onClick={() => setForm("new")} className={`${white} shrink-0`}>
          Сеанси нав
        </button>
      </div>

      <section className="flex flex-col gap-md">
        <h2 className="text-title-lg">
          {weekday}, {number} {month}
        </h2>
        {error ? (
          <Problem text={error} retry={retry} />
        ) : !data ? (
          waiting
        ) : !data.length ? (
          <p role="status" className="text-body-lg text-text-secondary">
            {loading ? "" : "Дар ин рӯз сеанс нест"}
          </p>
        ) : (
          <div aria-busy={loading} className={loading ? "opacity-50" : ""}>
            {data.some(({ endsAt }) => Date.parse(endsAt) > now) && (
              <p className="mb-sm text-body-md text-text-secondary">
                Барои бекор кардан сеансро ба чап кашед
              </p>
            )}
            <table className="w-full text-left max-md:block">
              <thead className="border-b border-border text-label-sm text-text-secondary max-md:sr-only">
                <tr className="*:py-sm *:pr-lg *:font-medium *:last:pr-0">
                  <th scope="col">Вақт</th>
                  <th scope="col">Филм</th>
                  <th scope="col">Зал</th>
                  <th scope="col">Нарх</th>
                  <th scope="col">
                    <span className="sr-only">Амалҳо</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-body-md max-md:block">
                {data.map((showtime) => {
                  const { id, startsAt, endsAt, movieTitle, hallName, hallType } = showtime;
                  const started = Date.parse(startsAt) <= now;
                  const over = Date.parse(endsAt) <= now;
                  const hall = `${hallName}, ${halls[hallType]}`;
                  const name = `${movieTitle}, ${timeOf(startsAt)}`;
                  const price = (
                    <span className="inline-flex items-center gap-sm whitespace-nowrap">
                      {priceOf(showtime)} сомонӣ
                      <Discount percent={showtime.discountPercent} />
                    </span>
                  );
                  return (
                    <tr
                      key={id}
                      {...(!over && swipe.bind(id, () => askCancel(showtime)))}
                      className={`${swipeRow} ${over ? "text-text-secondary" : ""}`}
                    >
                      <td
                        className={`w-20 shrink-0 text-title-md tabular-nums max-md:w-12 ${sliding}`}
                      >
                        {timeOf(startsAt)}
                      </td>
                      <td className={`max-md:min-w-0 max-md:grow ${sliding}`}>
                        <span className="text-label-lg wrap-anywhere">{movieTitle}</span>
                        <span className="mt-xs flex flex-col items-start gap-xs text-text-secondary md:hidden">
                          {hall}
                          {price}
                        </span>
                      </td>
                      <td className="text-text-secondary max-md:hidden">{hall}</td>
                      <td className="tabular-nums max-md:hidden">{price}</td>
                      <td>
                        <div className={`flex min-h-11 items-center justify-end ${sliding}`}>
                          {started ? (
                            <span className="text-text-secondary">
                              {over ? "Тамом шуд" : "Рафта истодааст"}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setForm(showtime)}
                              className={action}
                            >
                              <Pencil size={18} aria-hidden className={actionIcon} />
                              <span className={actionText}>Таҳрир</span>
                              <span className="sr-only">: {name}</span>
                            </button>
                          )}
                        </div>
                        {!over && (
                          <SwipeButton
                            swipe={swipe}
                            id={id}
                            text="Бекор кардан"
                            name={name}
                            run={() => askCancel(showtime)}
                          />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {form && (
        <ShowtimeForm
          cinema={cinema}
          showtime={form === "new" ? null : form}
          date={date < today ? today : date}
          saved={(day) => {
            setForm(null);
            if (day === date) retry();
            else go(day);
          }}
          close={() => setForm(null)}
        />
      )}
      {cancelling && (
        <CancelShowtime
          showtime={cancelling}
          done={() => {
            setCancelling(null);
            retry();
          }}
          close={() => setCancelling(null)}
        />
      )}
    </>
  );
}

export default function AdminShowtimesPage() {
  const [params] = useSearchParams();
  const given = params.get("date") ?? "";
  const date = Date.parse(given) ? given : isoOf(new Date(serverNow()).toISOString());

  return (
    <AdminCinema title="Сеансҳо">
      {(cinema) => <List key={cinema.id} cinema={cinema} date={date} />}
    </AdminCinema>
  );
}
