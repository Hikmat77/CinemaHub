import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { get, getAll, getPage, type Booking, type Showtime } from "../api";
import { waiting } from "../components/AdminCinema";
import DeskPayment, { Rows } from "../components/DeskPayment";
import Dialog from "../components/Dialog";
import Pagination from "../components/Pagination";
import Problem from "../components/Problem";
import { money } from "../components/TicketPaper";
import { useLoad } from "../load";
import { isSuper } from "../people";
import { maxSeats, summary } from "../seats";
import { control, dark } from "../styles";
import { dayOf, timeOf } from "../time";
import { useUser } from "../user";

const states = {
  Pending: { name: "Интизори пардохт", color: "text-amber" },
  Paid: { name: "Пардохтшуда", color: "text-turquoise" },
  Expired: { name: "Вақташ гузашт", color: "text-text-secondary" },
  Cancelled: { name: "Бекоршуда", color: "text-text-secondary" },
};

function Details({ id, refresh, close }: { id: number; refresh: () => void; close: () => void }) {
  const navigate = useNavigate();
  const { data: booking, error, retry } = useLoad(() => get<Booking>(`bookings/${id}`), [id]);
  const [ended, setEnded] = useState(false);

  function reload() {
    retry();
    refresh();
  }

  if (!booking)
    return (
      <Dialog title={`Брони № ${id}`} close={close}>
        {error ? <Problem text={error} retry={retry} /> : waiting}
      </Dialog>
    );

  const { startsAt, totalPrice, promoDiscount, bonusUsed, finalPrice } = booking;
  const status = ended && booking.status === "Pending" ? "Expired" : booking.status;
  const facts = [
    ["Фурӯш", booking.cashierUserId ? "Касса" : "Онлайн"],
    ...(promoDiscount + bonusUsed > 0 ? [["Нарх", money(totalPrice)]] : []),
    ...(promoDiscount > 0 ? [["Промокод", `−${money(promoDiscount)}`]] : []),
    ...(bonusUsed > 0 ? [["Бонус", `−${money(bonusUsed)}`]] : []),
  ];

  return (
    <Dialog title={`Брони № ${id}`} close={close}>
      <div>
        <p className="text-title-lg wrap-anywhere">{booking.movieTitle}</p>
        <p className="text-body-md text-text-secondary tabular-nums">
          {dayOf(startsAt)}, {timeOf(startsAt)}
          <br />
          {booking.cinemaName}, {booking.hallName}
        </p>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-xl gap-y-xs text-body-lg tabular-nums *:odd:text-text-secondary">
        <dt>Ҳолат</dt>
        <dd role="status" className={states[status].color}>
          {states[status].name}
        </dd>
        {facts.map(([name, value]) => (
          <div key={name} className="contents *:first:text-text-secondary">
            <dt>{name}</dt>
            <dd className="text-primary">{value}</dd>
          </div>
        ))}
      </dl>
      {status === "Pending" ? (
        <DeskPayment
          booking={booking}
          reload={reload}
          end={() => setEnded(true)}
          cancelled={reload}
          paid={() => navigate(`/cashier?done=${id}`)}
        />
      ) : (
        <>
          {booking.seats.length > maxSeats ? (
            <p className="text-title-md">{booking.seats.length} ҷой</p>
          ) : (
            <Rows seats={booking.seats} />
          )}
          <p className="text-headline-lg tabular-nums">{money(finalPrice)}</p>
        </>
      )}
    </Dialog>
  );
}

export default function BookingsPage() {
  const me = useUser()!;
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "";
  const date = params.get("date") ?? "";
  const wanted = params.get("showtime");
  const page = Number(params.get("page")) || 1;
  const [open, setOpen] = useState<number | null>(null);

  const { data, error, retry } = useLoad(async () => {
    const showtimes = date
      ? await getAll<Showtime>(`showtimes?cinemaId=${me.cinemaId ?? ""}&date=${date}`)
      : [];
    const showtime = showtimes.find(({ id }) => String(id) === wanted) ?? showtimes[0];
    const query = new URLSearchParams({ pageNumber: String(page), pageSize: "10" });
    if (status) query.set("status", status);
    if (showtime) query.set("showtimeId", String(showtime.id));
    const bookings = date && !showtime ? null : await getPage<Booking>(`bookings?${query}`);
    return { showtimes, showtime, bookings };
  }, [status, date, wanted, page]);

  useEffect(() => {
    const timer = setInterval(() => document.hidden || retry(), 10_000);
    return () => clearInterval(timer);
  });

  function filter(changes: Record<string, string>) {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    setParams(next, { replace: true });
  }

  const bookings = data?.bookings;

  return (
    <main className="flex w-full max-w-[1200px] flex-col gap-xl px-lg py-xl lg:px-3xl lg:py-2xl">
      <h1 className="text-display-lg-mobile lg:text-headline-lg">Бронҳо</h1>
      <div className="grid grid-cols-2 gap-md md:flex md:flex-wrap">
        <select
          aria-label="Ҳолат"
          value={status}
          onChange={(event) => filter({ status: event.target.value })}
          className={control}
        >
          <option value="">Ҳар ҳолат</option>
          {Object.entries(states).map(([key, { name }]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
        <input
          type="date"
          aria-label="Рӯзи сеанс"
          value={date}
          onChange={(event) => filter({ date: event.target.value, showtime: "" })}
          className={control}
        />
        {date && !!data?.showtimes.length && (
          <select
            aria-label="Сеанс"
            value={data.showtime?.id}
            onChange={(event) => filter({ showtime: event.target.value })}
            className={`${control} max-md:col-span-2`}
          >
            {data.showtimes.map(({ id, startsAt, movieTitle, hallName, cinemaName }) => (
              <option key={id} value={id}>
                {timeOf(startsAt)}, {movieTitle}, {hallName}
                {isSuper(me) && `, ${cinemaName}`}
              </option>
            ))}
          </select>
        )}
        {date && (
          <button
            type="button"
            onClick={() => filter({ date: "", showtime: "" })}
            className={`${dark} max-md:col-span-2`}
          >
            Ҳамаи рӯзҳо
          </button>
        )}
      </div>

      {error && <Problem text={error} retry={retry} />}
      {!data ? (
        !error && waiting
      ) : !bookings?.items.length ? (
        <p role="status" className="text-body-lg text-text-secondary">
          {bookings ? "Чунин брон нест" : "Дар ин рӯз сеанс нест"}
        </p>
      ) : (
        <div className="flex flex-col gap-2xl">
          <ul className="divide-y divide-border border-y border-border">
            {bookings.items.map((booking) => {
              const { id, startsAt, seats, cashierUserId, finalPrice } = booking;
              const { name, color } = states[booking.status];
              return (
                <li key={id}>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setOpen(id)}
                    className="grid min-h-14 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-lg py-sm text-left text-body-md tabular-nums -outline-offset-2 hover:bg-panel md:grid-cols-[48px_minmax(0,3fr)_minmax(0,2fr)_64px_100px_136px] lg:px-md"
                  >
                    <span className="text-text-secondary max-md:hidden">
                      <span className="sr-only">Брони № </span>
                      {id}
                    </span>
                    <span className="flex flex-col">
                      <span className="text-title-md wrap-anywhere">{booking.movieTitle}</span>
                      <span className="text-text-secondary">
                        {dayOf(startsAt)}, {timeOf(startsAt)}, {booking.hallName}
                        {isSuper(me) && `, ${booking.cinemaName}`}
                      </span>
                      <span className={`md:hidden ${color}`}>{name}</span>
                    </span>
                    <span className="max-md:hidden">
                      {seats.length > maxSeats ? `${seats.length} ҷой` : summary(seats)}
                    </span>
                    <span className="text-text-secondary max-md:hidden">
                      {cashierUserId ? "Касса" : "Онлайн"}
                    </span>
                    <span className="text-right text-label-lg">{money(finalPrice)}</span>
                    <span className={`max-md:hidden ${color}`}>{name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <Pagination total={bookings.totalPages} onClick={() => scrollTo(0, 0)} />
        </div>
      )}
      {open && <Details key={open} id={open} refresh={retry} close={() => setOpen(null)} />}
    </main>
  );
}
