import { X } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router";
import { get, type Showtime } from "../api";
import BackHeader from "../components/BackHeader";
import LiveNews from "../components/LiveNews";
import Problem from "../components/Problem";
import SeatMap from "../components/SeatMap";
import Waitlist from "../components/Waitlist";
import { useLoad } from "../load";
import { brief, closedText, isFull, limit, maxSeats, nameOf, useSeats } from "../seats";
import { chosen as active, other, quiet, white } from "../styles";
import { dateOfMoment, dayOf, timeOf } from "../time";

function Choice({ showtime }: { showtime: Showtime }) {
  const { plan, error, retry, seats, total, news, warning, best, choose, toggle, findBest, next } =
    useSeats(showtime.id);

  if (!plan)
    return error ? (
      <Problem text={error} retry={retry} />
    ) : (
      <div
        role="status"
        aria-label="Бор мешавад"
        className="-mx-lg h-[480px] animate-pulse bg-panel lg:mx-0 lg:h-[640px] lg:rounded-lg"
      />
    );

  if (isFull(plan))
    return (
      <div className="flex flex-1 flex-col gap-xl lg:grid lg:flex-none lg:grid-cols-[minmax(0,1fr)_384px] lg:items-start lg:gap-2xl">
        <LiveNews news={news} />
        <SeatMap plan={plan} chosen={seats} news={news} toggle={toggle} />
        <section className="sticky bottom-0 z-10 -mx-lg mt-auto flex flex-col gap-lg border-t border-border bg-panel p-lg lg:static lg:m-0 lg:gap-xl lg:rounded-lg lg:border lg:p-2xl">
          <div className="flex flex-col gap-xs lg:gap-sm">
            <h2 className="text-title-lg lg:text-headline-md">Ҷойи холӣ нест</h2>
            <p className="text-body-md text-text-secondary">
              Ҳамаи {plan.seats.filter(({ state }) => state !== "Broken").length} ҷой барои ин сеанс
              банд аст
            </p>
          </div>
          <Waitlist showtimeId={showtime.id} plan={plan} refresh={retry} />
        </section>
      </div>
    );

  const sum = <>{total.toLocaleString("ru")} сомонӣ</>;
  const button = (
    <button type="button" disabled={!seats.length} onClick={next} className={`${white} shrink-0`}>
      Идома
    </button>
  );

  return (
    <>
      <LiveNews news={news} />
      <div className="grid items-start gap-xl lg:grid-cols-[minmax(0,1fr)_384px] lg:gap-2xl">
        <SeatMap plan={plan} chosen={seats} news={news} toggle={toggle} />
        <div className="flex min-w-0 flex-col gap-xl">
          <section className="flex flex-col gap-md rounded-lg border border-border bg-panel p-lg lg:p-xl">
            <h2 className="text-title-md">Ҷойҳои беҳтарин</h2>
            <div className="grid grid-cols-4 gap-sm">
              {Array.from({ length: maxSeats }, (_, index) => index + 1).map((count) => (
                <button
                  key={count}
                  type="button"
                  aria-label={`${count} ҷой`}
                  aria-pressed={best === count}
                  onClick={() => findBest(count)}
                  className={`h-11 rounded-sm border text-label-lg tabular-nums ${best === count ? active : other}`}
                >
                  {count}
                </button>
              ))}
            </div>
          </section>

          <section className="hidden max-h-[max(389px,calc(100svh-342px))] scroll-pt-[60px] scroll-pb-[173px] flex-col overflow-y-auto overscroll-contain rounded-lg border border-border bg-panel px-xl lg:flex">
            <div className="sticky top-0 flex items-center justify-between bg-panel pt-xl pb-md">
              <h2 className="text-title-md">Ҷойҳои интихобшуда</h2>
              {seats.length > 0 && (
                <button type="button" onClick={() => choose([])} className={quiet}>
                  Ҳамаро тоза кардан
                </button>
              )}
            </div>
            {seats.length ? (
              <ul className="flex flex-col gap-sm">
                {seats.map((seat) => (
                  <li
                    key={seat.seatId}
                    className="flex items-center justify-between rounded-sm border border-border bg-background pl-md text-body-md tabular-nums"
                  >
                    {nameOf(seat)}, {seat.price.toLocaleString("ru")} сомонӣ
                    <button
                      type="button"
                      aria-label={`${nameOf(seat)}: бекор кардан`}
                      onClick={() => toggle(seat)}
                      className="inline-flex size-11 items-center justify-center rounded-xs text-text-secondary -outline-offset-2 hover:text-primary"
                    >
                      <X size={18} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-body-md">Ҷойро дар нақша интихоб кунед</p>
            )}
            <div className="sticky bottom-0 flex flex-col gap-md bg-panel pt-md pb-xl">
              {warning ? (
                <p role="alert" className="text-label-lg text-brand-red">
                  {warning}
                </p>
              ) : (
                <p className="text-label-sm text-text-secondary">{limit}</p>
              )}
              <p className="flex items-center justify-between border-t border-border pt-md">
                <span className="text-body-lg text-text-secondary">Ҳамагӣ</span>
                <span className="text-headline-md tabular-nums">{sum}</span>
              </p>
              {button}
            </div>
          </section>
        </div>
      </div>

      <div className="sticky bottom-0 z-10 -mx-lg mt-auto flex flex-col gap-sm border-t border-border bg-panel p-lg lg:hidden">
        {warning && (
          <p role="alert" className="text-label-lg text-brand-red">
            {warning}
          </p>
        )}
        <div className="flex items-center justify-between gap-md">
          <p className="flex min-w-0 flex-col tabular-nums">
            <span className="text-label-sm text-text-secondary">
              {seats.length ? brief(seats) : "Ҷойро дар нақша интихоб кунед"}
            </span>
            <span className="text-title-lg">{sum}</span>
          </p>
          {button}
        </div>
      </div>
    </>
  );
}

export default function SeatsPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { data, error, retry } = useLoad(() => get<Showtime>(`showtimes/${id}`), [id]);
  const showtime = String(data?.id) === id ? data : null;
  const closed = showtime && closedText(showtime);
  const tab = "inline-flex h-11 items-center rounded-xs px-md text-label-lg lg:px-lg";

  return (
    <>
      <BackHeader
        title={showtime?.movieTitle ?? "Интихоби ҷой"}
        to={showtime ? `/movies/${showtime.movieId}` : "/schedule"}
        text={
          showtime && (
            <>
              <span className="hidden lg:inline">
                {showtime.cinemaName}, {showtime.hallName}, {dateOfMoment(showtime.startsAt)},{" "}
              </span>
              <span className="lg:hidden">
                {showtime.hallName}, {dayOf(showtime.startsAt)},{" "}
              </span>
              {timeOf(showtime.startsAt)}
            </>
          )
        }
      >
        <nav
          aria-label="Намуди зал"
          className="flex shrink-0 rounded-sm border border-border bg-panel p-0.5"
        >
          <span aria-current="page" className={`${tab} bg-primary text-on-primary`}>
            2D
          </span>
          <Link
            to={{ pathname: `/showtimes/${id}/3d`, search: `${params}` }}
            replace
            className={`${tab} text-text-secondary hover:text-primary`}
          >
            3D
          </Link>
        </nav>
      </BackHeader>
      <main className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col gap-xl px-lg lg:px-2xl lg:py-2xl">
        {error ? (
          <div className="pt-2xl lg:pt-0">
            <Problem text={error} retry={retry} />
          </div>
        ) : closed ? (
          <div className="flex flex-col items-start gap-lg pt-2xl lg:pt-0">
            <p className="text-title-lg">{closed}</p>
            <Link to={`/movies/${showtime.movieId}`} className={white}>
              Сеансҳои дигар
            </Link>
          </div>
        ) : (
          showtime && <Choice key={showtime.id} showtime={showtime} />
        )}
      </main>
    </>
  );
}
