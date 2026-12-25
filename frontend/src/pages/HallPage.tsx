import { ArrowLeft, Eye, Minus, Plus, RotateCcw } from "lucide-react";
import { lazy, Suspense, useMemo, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { get, type Movie, type Showtime } from "../api";
import type { Chair } from "../components/Chairs";
import type { HallView } from "../components/Hall";
import { posterOf, wideOf } from "../components/Poster";
import { states } from "../components/SeatMap";
import LiveNews from "../components/LiveNews";
import Waitlist from "../components/Waitlist";
import { useLoad } from "../load";
import { brief, closedText, isFull, nameOf, useSeats } from "../seats";
import { dark, white } from "../styles";
import { dateOfMoment, dayOf, timeOf } from "../time";
import { hasWebgl, lite } from "../webgl";

const Hall = lazy(() => import("../components/Hall"));
const round =
  "size-12 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface-elevated text-label-lg hover:border-text-secondary";
const waiting = (
  <p role="status" className="absolute inset-0 grid place-items-center text-body-lg">
    Зал бор мешавад…
  </p>
);

function Choice({ showtime, flat }: { showtime: Showtime; flat: string }) {
  const navigate = useNavigate();
  const { plan, error, retry, seats, last, total, news, warning, choose, toggle, next } = useSeats(
    showtime.id,
  );
  const { state } = useLocation();
  const seat = seats.find(({ seatId }) => seatId === state?.view);
  const { data: movie } = useLoad(
    () => get<Movie>(`movies/${showtime.movieId}`),
    [showtime.movieId],
  );
  const look = (seatId: number, replace = false) =>
    navigate({ search: window.location.search }, { state: { view: seatId }, replace });
  const view = useRef<HallView>(null);
  const [near, setNear] = useState<Chair>();

  const chosen = seats.map(({ seatId }) => seatId).join();
  const key = plan?.seats.map(({ state }) => state[0]).join("");
  const chairs = useMemo(
    () =>
      plan?.seats.map((seat): Chair => ({
        ...seat,
        look: seats.includes(seat)
          ? "Chosen"
          : seat.state !== "Free" && news?.ids.includes(seat.seatId)
            ? "News"
            : seat.state,
      })),
    [chosen, key, news],
  );

  const full = plan && isFull(plan);

  if (error && !plan) return <Navigate to={flat} replace />;

  return (
    <>
      <div className="absolute inset-0 cursor-grab active:cursor-grabbing">
        {plan && chairs ? (
          <Suspense fallback={waiting}>
            <Hall
              title={showtime.movieTitle}
              picture={(movie && (wideOf(movie) || posterOf(movie))) || undefined}
              seat={seat}
              chairs={chairs}
              rows={plan.rowsCount}
              perRow={plan.seatsPerRow}
              focus={seat ? undefined : near?.row}
              lite={lite}
              view={view}
              select={(chair) => !seat && chair.state === "Free" && toggle(chair)}
              hover={setNear}
              fallback={() =>
                navigate(`/showtimes/${showtime.id}${window.location.search}`, { replace: true })
              }
            />
          </Suspense>
        ) : (
          waiting
        )}
      </div>

      <LiveNews news={news} />

      {seat ? (
        <>
          <button
            type="button"
            autoFocus
            onClick={() => navigate(-1)}
            className={`${dark} absolute top-lg left-lg lg:top-2xl lg:left-2xl`}
          >
            <ArrowLeft size={20} aria-hidden />
            Бозгашт ба зал
          </button>
          {seats.length > 1 && (
            <button
              type="button"
              onClick={() => look(seats[(seats.indexOf(seat) + 1) % seats.length].seatId, true)}
              className={`${dark} absolute top-lg right-lg lg:top-2xl lg:right-2xl`}
            >
              Ҷойи дигар
            </button>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-lg p-lg short:py-md lg:px-2xl lg:py-xl">
            <div className="min-w-0 tabular-nums text-shadow-lg/80">
              <h1 className="text-title-lg lg:text-headline-md">{nameOf(seat)}</h1>
              <p className="text-body-md">
                {showtime.cinemaName}, {showtime.hallName} ·{" "}
                <span className="whitespace-nowrap">{seat.price.toLocaleString("ru")} сомонӣ</span>
              </p>
            </div>
            <button
              type="button"
              onClick={next}
              className={`${white} pointer-events-auto shrink-0 lg:px-2xl`}
            >
              Идома
            </button>
          </div>
        </>
      ) : (
        <>
          <header className="pointer-events-none relative flex items-start justify-between gap-sm p-lg lg:p-2xl">
            <div className="pointer-events-auto min-w-0 rounded-md border border-border bg-panel/95 lg:max-w-[400px] px-md py-sm lg:px-xl lg:py-md">
              <h1 className="truncate text-title-md">{showtime.movieTitle}</h1>
              <p className="text-label-sm text-text-secondary tabular-nums lg:text-body-md">
                <span className="hidden lg:inline">
                  {showtime.cinemaName}, {showtime.hallName}, {dateOfMoment(showtime.startsAt)}
                  ,{" "}
                </span>
                <span className="lg:hidden">
                  {showtime.hallName}, {dayOf(showtime.startsAt)},{" "}
                </span>
                {timeOf(showtime.startsAt)}
              </p>
            </div>
            <div className="pointer-events-auto flex gap-sm">
              <button
                type="button"
                aria-label="Намуд аз ҷой"
                disabled={!last}
                onClick={() => last && look(last.seatId)}
                className={`${round} inline-flex gap-sm disabled:opacity-50 sm:w-auto sm:px-lg`}
              >
                <Eye size={20} aria-hidden />
                <span className="hidden sm:inline">Намуд</span>
              </button>
              <Link to={flat} replace aria-label="Нақшаи 2D" className={`${round} inline-flex`}>
                2D
              </Link>
              <button
                type="button"
                aria-label="Наздик кардан"
                onClick={() => view.current?.zoom(0.75)}
                className={`${round} hidden sm:inline-flex`}
              >
                <Plus size={20} />
              </button>
              <button
                type="button"
                aria-label="Дур кардан"
                onClick={() => view.current?.zoom(1.33)}
                className={`${round} hidden sm:inline-flex`}
              >
                <Minus size={20} />
              </button>
              <button
                type="button"
                aria-label="Аз нав"
                onClick={() => view.current?.reset()}
                className={`${round} inline-flex`}
              >
                <RotateCcw size={20} />
              </button>
            </div>
          </header>

          {(warning || near) && (
            <p
              role={warning ? "alert" : undefined}
              className={`pointer-events-none absolute top-[88px] left-1/2 w-max lg:top-[108px] min-[72.5rem]:top-[38px] max-w-[calc(100%-32px)] -translate-x-1/2 rounded-sm border border-border bg-panel px-md py-sm text-center text-label-lg tabular-nums ${warning ? "text-brand-red" : ""}`}
            >
              {warning ||
                (near &&
                  `${nameOf(near)}${near.type === "Vip" ? ", VIP" : ""}, ${near.state === "Free" ? `${near.price.toLocaleString("ru")} сомонӣ` : states[near.state]}`)}
            </p>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0">
            <div className="flex flex-col gap-md p-lg short:flex-row short:py-md lg:flex-row lg:items-center lg:gap-xl lg:px-2xl lg:py-xl">
              <p className="text-title-md text-shadow-lg/80 tabular-nums short:flex-1 lg:flex-1">
                {seats.length
                  ? brief(seats)
                  : full
                    ? "Ҷойи холӣ нест"
                    : "Барои интихоб курсиро пахш кунед"}
              </p>
              {seats.length > 1 && (
                <button
                  type="button"
                  onClick={() => choose([])}
                  className="pointer-events-auto -my-md shrink-0 self-end py-md text-body-md text-shadow-lg/80 hover:underline short:hidden lg:self-auto"
                >
                  Ҳамаро тоза кардан
                </button>
              )}
              {full ? (
                <div className="pointer-events-auto shrink-0">
                  <Waitlist showtimeId={showtime.id} plan={plan} refresh={retry} />
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!seats.length}
                  onClick={next}
                  className={`${white} pointer-events-auto shrink-0 tabular-nums lg:px-2xl`}
                >
                  Идома, {total.toLocaleString("ru")} сомонӣ
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default function HallPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const [able] = useState(hasWebgl);
  const { data, error } = useLoad(() => get<Showtime>(`showtimes/${id}`), [id]);
  const showtime = String(data?.id) === id ? data : null;
  const flat = `/showtimes/${id}?${params}`;

  if (!able || error || (showtime && closedText(showtime))) return <Navigate to={flat} replace />;
  return (
    <main className="relative h-svh overflow-hidden">
      {showtime ? <Choice key={showtime.id} showtime={showtime} flat={flat} /> : waiting}
    </main>
  );
}
