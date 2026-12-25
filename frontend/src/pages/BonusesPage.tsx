import { ArrowLeft, Gift } from "lucide-react";
import type { CSSProperties } from "react";
import { Link, Navigate, useSearchParams } from "react-router";
import {
  get,
  getAll,
  getPage,
  type BonusChange,
  type Booking,
  type Loyalty,
  type Movie,
  type Ticket,
} from "../api";
import { waiting } from "../components/AdminCinema";
import { levels } from "../components/Bonuses";
import Pagination from "../components/Pagination";
import Poster from "../components/Poster";
import Problem from "../components/Problem";
import { money } from "../components/TicketPaper";
import { useLoad } from "../load";
import { dayOf, timeOf } from "../time";
import { useUser } from "../user";

const steps = [
  { level: "Bronze", percent: 2, from: 0 },
  { level: "Silver", percent: 5, from: 500 },
  { level: "Gold", percent: 7, from: 1500 },
  { level: "Platinum", percent: 10, from: 3000 },
] as const;

const kinds = {
  Earn: { name: "Барои билет", sign: "+", color: "text-turquoise" },
  Return: { name: "Баргашт", sign: "+", color: "text-turquoise" },
  Spend: { name: "Харҷ шуд", sign: "−", color: "" },
};

function Ladder({ loyalty }: { loyalty: Loyalty }) {
  const spent = loyalty.totalSpent;
  const next = steps.find(({ from }) => from > spent);
  return (
    <section aria-label="Сатҳҳо" className="flex flex-col gap-lg">
      <ol className="sm:grid sm:grid-cols-4">
        {steps.map(({ level, percent, from }, index) => {
          const end = steps[index + 1]?.from;
          const share = end ? Math.min(Math.max((spent - from) / (end - from), 0), 1) : 0;
          return (
            <li
              key={level}
              aria-current={level === loyalty.level ? "step" : undefined}
              className="group relative pb-xl pl-3xl text-text-secondary last:pb-0 aria-[current]:text-primary sm:pt-3xl sm:pb-0 sm:pl-0"
            >
              {end && (
                <span
                  aria-hidden
                  style={{ "--share": `${share * 100}%` } as CSSProperties}
                  className="absolute top-4 -bottom-4 left-[10px] w-1 bg-surface-elevated sm:inset-x-0 sm:top-[10px] sm:h-1 sm:w-full"
                >
                  <span className="block h-(--share) w-full bg-brand-red sm:h-full sm:w-(--share)" />
                </span>
              )}
              <span
                aria-hidden
                className={`absolute top-1 left-0 size-6 rounded-full border-4 border-background sm:top-0 ${spent >= from ? "bg-brand-red" : "bg-border-strong"} group-aria-[current]:bg-primary`}
              />
              <p className="flex items-baseline justify-between gap-md sm:flex-col sm:gap-0">
                <span className="text-title-md lg:text-title-lg">{levels[level]}</span>
                <span className="text-headline-md tabular-nums">{percent}%</span>
              </p>
            </li>
          );
        })}
      </ol>
      <p className="text-body-lg tabular-nums">
        {next
          ? `То сатҳи «${levels[next.level]}» ${money(next.from - spent)} монд`
          : "Ин сатҳи баландтарин аст"}
      </p>
    </section>
  );
}

function History({ films }: { films: Films | null }) {
  const [params] = useSearchParams();
  const page = params.get("page") ?? "1";
  const { data, error, loading, retry } = useLoad(
    () => getPage<BonusChange>(`loyalty/me/history?pageSize=20&pageNumber=${page}`),
    [page],
  );

  if (error) return <Problem text={error} retry={retry} />;
  if (!data) return waiting;
  if (!data.items.length)
    return (
      <p role="status" className="text-title-lg">
        Ҳоло бонус нест
      </p>
    );

  const days = [...new Set(data.items.map(({ createdAt }) => dayOf(createdAt)))];

  return (
    <div aria-busy={loading} className="flex flex-col gap-2xl">
      {days.map((day) => (
        <section key={day} className="flex flex-col gap-lg">
          <h2 className="text-headline-md tabular-nums">{day}</h2>
          <ul className="flex flex-col gap-xl">
            {data.items
              .filter(({ createdAt }) => dayOf(createdAt) === day)
              .map(({ id, type, amount, bookingId, ticketId, createdAt }) => {
                const { name, sign, color } = kinds[type];
                const title = films?.titleOf(ticketId, bookingId);
                const movie = films?.movies.find((one) => one.title === title);
                return (
                  <li key={id} className="group relative flex items-center gap-lg">
                    <span
                      aria-hidden
                      className="flex h-21 w-14 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-surface-elevated *:text-label-sm *:wrap-anywhere [&>div]:p-xs"
                    >
                      {title ? (
                        <Poster movie={movie ?? { title, posterUrl: null }} />
                      ) : (
                        <Gift size={28} strokeWidth={1.5} />
                      )}
                    </span>
                    <div className="flex min-w-0 grow flex-col">
                      <p
                        className={`text-[28px] leading-tight font-bold tabular-nums lg:text-[32px] ${color}`}
                      >
                        {sign}
                        {amount.toLocaleString("ru")}
                      </p>
                      <p className="text-title-md wrap-anywhere">
                        {type === "Earn" && ticketId ? (
                          <Link
                            to={`/tickets/${ticketId}`}
                            className="after:absolute after:inset-0 group-hover:underline"
                          >
                            {name}
                          </Link>
                        ) : (
                          name
                        )}
                      </p>
                      {title && (
                        <p className="text-body-md wrap-anywhere text-text-secondary">{title}</p>
                      )}
                    </div>
                    <time
                      dateTime={createdAt}
                      className="shrink-0 self-start pt-sm text-body-md text-text-secondary tabular-nums"
                    >
                      {timeOf(createdAt)}
                    </time>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
      <Pagination total={data.totalPages} onClick={() => scrollTo(0, 0)} />
    </div>
  );
}

type Films = {
  movies: Movie[];
  titleOf: (ticketId: number | null, bookingId: number | null) => string | undefined;
};

async function loadFilms(): Promise<Films> {
  const [movies, tickets, bookings] = await Promise.all([
    getAll<Movie>("movies"),
    get<Ticket[]>("tickets/my"),
    get<Booking[]>("bookings/my"),
  ]);
  return {
    movies,
    titleOf: (ticketId, bookingId) =>
      (tickets.find(({ id }) => id === ticketId) ?? bookings.find(({ id }) => id === bookingId))
        ?.movieTitle,
  };
}

function Content() {
  const { data: loyalty, error, retry } = useLoad(() => get<Loyalty>("loyalty/me"), []);
  const { data: films } = useLoad(loadFilms, []);

  if (error) return <Problem text={error} retry={retry} />;
  if (!loyalty) return waiting;
  return (
    <div className="flex max-w-[800px] flex-col gap-3xl">
      <div className="flex flex-col gap-xl">
        <p className="text-[40px] leading-tight font-bold tracking-tight tabular-nums lg:text-[64px]">
          {money(loyalty.balance)}
        </p>
        <Ladder loyalty={loyalty} />
        <p className="text-body-md text-text-secondary">
          Бонус баъди санҷиши билет дар даромад меояд. Агар билетро худатон баргардонед, бонуси
          харҷшуда барнамегардад.
        </p>
      </div>
      <History films={films} />
    </div>
  );
}

export default function BonusesPage() {
  const user = useUser();
  if (user === null) return <Navigate to="/login" state={{ from: "/profile/bonuses" }} replace />;
  return (
    <main className="mx-auto flex min-h-[calc(100svh-72px)] w-full max-w-[1280px] flex-col gap-xl px-lg py-2xl lg:px-2xl lg:py-3xl">
      <div className="flex flex-col gap-xs">
        <Link
          to="/profile"
          className="-mt-md inline-flex h-11 items-center gap-sm self-start text-label-lg text-text-secondary hover:text-primary"
        >
          <ArrowLeft size={18} aria-hidden />
          Профил
        </Link>
        <h1 className="text-display-lg-mobile lg:text-display-lg">Бонусҳои ман</h1>
      </div>
      {user && <Content key={user.id} />}
    </main>
  );
}
