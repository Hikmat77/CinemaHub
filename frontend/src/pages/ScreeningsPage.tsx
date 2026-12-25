import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { get, getAll, type Cinema, type Movie, type MyPledge, type Screening } from "../api";
import { useCity } from "../city";
import LoginLink from "../components/LoginLink";
import Opening from "../components/Opening";
import Pledge from "../components/Pledge";
import { posterOf, wideOf } from "../components/Poster";
import Problem from "../components/Problem";
import Propose from "../components/Propose";
import { useLoad } from "../load";
import { white } from "../styles";
import { dayOf, timeOf } from "../time";
import { useUser } from "../user";

const states = {
  Active: "Одам ҷамъ мешавад",
  Converted: "Билетҳо омодаанд",
  Refunded: "Пул баргашт",
};
const isAhead = (moment: string) => Date.parse(moment) > Date.now();
const seatsOf = (pledges: MyPledge[]) =>
  pledges.reduce((total, { seatsCount }) => total + seatsCount, 0);

async function loadScreenings() {
  const [collecting, confirmed] = await Promise.all([
    getAll<Screening>("screenings?status=Collecting"),
    getAll<Screening>("screenings?status=Confirmed"),
  ]);
  return [
    ...collecting.filter(
      ({ id, deadline }) => isAhead(deadline!) && !confirmed.some((opened) => opened.id === id),
    ),
    ...confirmed.filter(({ startsAt }) => isAhead(startsAt)),
  ];
}

async function load(cityId: number | undefined, loggedIn: boolean) {
  const [cinemas, movies, screenings, pledges] = await Promise.all([
    get<Cinema[]>(`cinemas?cityId=${cityId ?? ""}`),
    getAll<Movie>("movies"),
    loadScreenings(),
    loggedIn ? get<MyPledge[]>("screenings/my-pledges") : [],
  ]);
  return {
    near: cinemas.map(({ id }) => id),
    cinemas: cinemas.filter(({ isActive }) => isActive),
    movies,
    pledges,
    screenings,
  };
}

type FrameProps = {
  screening: Screening;
  movie?: Movie;
  mine: number;
  guest: boolean;
  join: () => void;
};

function Frame({ screening, movie, mine, guest, join }: FrameProps) {
  const { movieTitle, cinemaName, hallName, startsAt, deadline, showtimeId } = screening;
  const collected = screening.collectedSeats;
  const needed = screening.minSeats!;
  const opened = screening.status === "Confirmed";
  const share = opened ? 100 : Math.min(collected / needed, 1) * 100;
  const wide = movie && wideOf(movie);
  const image = wide || (movie && posterOf(movie));
  const picture = image && (
    <img
      src={image}
      alt=""
      className={`absolute inset-0 size-full object-cover ${wide ? "" : "scale-110 blur-2xl"}`}
    />
  );
  return (
    <article className="relative isolate flex min-h-[400px] flex-col justify-end overflow-hidden rounded-lg border border-border-strong bg-surface-elevated lg:min-h-[340px]">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 brightness-[0.35] grayscale">{picture}</div>
        <div
          className="absolute inset-0 bg-brand-red/30 transition-[clip-path] duration-1000 ease-out motion-reduce:transition-none"
          style={{ clipPath: `inset(0 ${100 - share}% 0 0)` }}
        >
          {picture}
        </div>
        {!opened && (
          <div
            className="absolute inset-y-0 w-0.5 bg-brand-red transition-[left] duration-1000 ease-out motion-reduce:transition-none"
            style={{ left: `${share}%` }}
          />
        )}
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-background via-background/75 to-transparent" />
      </div>
      <div className="flex flex-col gap-lg p-lg lg:flex-row lg:items-end lg:justify-between lg:gap-2xl lg:p-xl">
        <div className="flex min-w-0 flex-col gap-xs">
          <h2 className="text-display-lg-mobile wrap-anywhere lg:text-display-lg">{movieTitle}</h2>
          <p className="text-title-md tabular-nums">
            {dayOf(startsAt)}, {timeOf(startsAt)}
          </p>
          <p className="text-body-md text-text-secondary">
            {cinemaName}, {hallName}
          </p>
          {mine > 0 && <p className="text-label-lg">Шумо {mine} ҷой гирифтед</p>}
        </div>
        <div className="flex shrink-0 flex-col gap-md lg:w-[300px]">
          <div className="flex items-end justify-between gap-md tabular-nums">
            {opened ? (
              <p className="text-title-lg">Сеанс кушода шуд</p>
            ) : (
              <p>
                <span key={collected} className="count-pop inline-block text-display-lg">
                  {collected}
                </span>
                <span className="text-title-lg text-text-secondary"> аз {needed}</span>
                <span className="text-label-lg"> ҷой</span>
              </p>
            )}
            <p className={`text-title-md ${opened ? "pb-0.5" : "pb-sm"}`}>
              {screening.pricePerSeat!.toLocaleString("ru")} сомонӣ
            </p>
          </div>
          {opened ? (
            <Link to={`/showtimes/${showtimeId}`} className={white}>
              Интихоби ҷой
            </Link>
          ) : guest ? (
            <LoginLink className={white}>Ҷой гирифтан</LoginLink>
          ) : (
            <button type="button" onClick={join} className={white}>
              Ҷой гирифтан
            </button>
          )}
          {!opened && (
            <p className="text-body-md">
              Ҷамъоварӣ то {dayOf(deadline!)}, {timeOf(deadline!)}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

function MyPledges({ pledges }: { pledges: MyPledge[] }) {
  return (
    <section className="flex flex-col gap-md">
      <h2 className="text-title-lg lg:text-headline-md">Ҷойҳои ман</h2>
      <ul className="flex flex-col divide-y divide-border">
        {pledges.map(({ id, movieTitle, cinemaName, startsAt, seatsCount, amount, status }) => (
          <li
            key={id}
            className="flex flex-col gap-x-xl gap-y-xs py-lg sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 flex-col">
              <span className="text-title-md wrap-anywhere">{movieTitle}</span>
              <span className="text-body-md text-text-secondary tabular-nums">
                {cinemaName}, {dayOf(startsAt)}, {timeOf(startsAt)}
              </span>
            </div>
            <div className="flex shrink-0 flex-col sm:items-end">
              <span className="text-label-lg tabular-nums">
                {seatsCount} ҷой, {amount.toLocaleString("ru")} сомонӣ
              </span>
              {status === "Converted" ? (
                <Link to="/tickets" className="text-label-lg underline underline-offset-4">
                  {states[status]}
                </Link>
              ) : (
                <span className="text-body-md text-text-secondary">{states[status]}</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function ScreeningsPage() {
  const user = useUser();
  const { city } = useCity();
  const [proposing, setProposing] = useState(false);
  const [joining, setJoining] = useState<Screening | null>(null);
  const { data, error, retry } = useLoad(() => load(city?.id, !!user), [city?.id, user?.id]);
  const [latest, setLatest] = useState<Screening[]>();
  const [opened, setOpened] = useState<Screening>();
  const seen = useRef(new Map<number, Screening["status"]>());

  useEffect(() => {
    setLatest(undefined);
    if (!data) return;
    let current = true;
    let busy = false;
    const timer = setInterval(async () => {
      if (document.hidden || busy) return;
      busy = true;
      const next = await loadScreenings().catch(() => undefined);
      busy = false;
      if (current && next) setLatest(next);
    }, 3000);
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [data]);

  const all = latest ?? data?.screenings;
  useEffect(() => {
    if (!all || !data) return;
    const ready = all.find(
      ({ id, status, cinemaId }) =>
        status === "Confirmed" &&
        seen.current.get(id) === "Collecting" &&
        data.near.includes(cinemaId),
    );
    for (const { id, status } of all) seen.current.set(id, status);
    if (!ready) return;
    setOpened(ready);
    if (latest) retry();
  }, [all]);

  const screenings = all?.filter(({ cinemaId }) => data?.near.includes(cinemaId)) ?? [];
  const mineOf = (id: number) =>
    seatsOf(data?.pledges.filter(({ screeningId }) => screeningId === id) ?? []);

  return (
    <main className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col gap-2xl px-lg py-2xl lg:px-2xl lg:py-3xl">
      <div className="flex flex-col gap-lg md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-sm">
          <h1 className="text-display-lg-mobile lg:text-display-lg">Сеанси мардумӣ</h1>
          <p className="max-w-[600px] text-body-lg text-text-secondary">
            Филми дилхоҳро пешниҳод кунед ва ҷой гиред. Вақте ҷойҳои лозимӣ пур мешаванд, сеанс
            кушода мешавад. Агар не, пул бармегардад.
          </p>
        </div>
        {user ? (
          <button
            type="button"
            disabled={!data?.cinemas.length}
            onClick={() => setProposing(true)}
            className={`${white} shrink-0`}
          >
            Пешниҳоди филм
          </button>
        ) : (
          user === null && <LoginLink className={`${white} shrink-0`}>Пешниҳоди филм</LoginLink>
        )}
      </div>
      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        <div
          role="status"
          aria-label="Бор мешавад"
          className="h-[340px] animate-pulse rounded-lg bg-panel"
        />
      ) : (
        <>
          {screenings.length ? (
            <ul className="flex flex-col gap-lg lg:gap-xl">
              {screenings.map((screening) => (
                <li key={screening.id}>
                  <Frame
                    screening={screening}
                    movie={data.movies.find(({ id }) => id === screening.movieId)}
                    mine={mineOf(screening.id)}
                    guest={!user}
                    join={() => setJoining(screening)}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-title-lg">
              Дар ин шаҳр ҳоло ҷамъоварӣ нест. Аввалин шуда филм пешниҳод кунед.
            </p>
          )}
          {data.pledges.length > 0 && <MyPledges pledges={data.pledges} />}
        </>
      )}
      {proposing && data && (
        <Propose
          movies={data.movies.filter(({ status }) => status !== "Finished")}
          cinemas={data.cinemas}
          close={() => setProposing(false)}
        />
      )}
      {joining && (
        <Pledge
          screening={joining}
          done={({ screeningStatus }) => {
            retry();
            if (screeningStatus === "Confirmed") setJoining(null);
          }}
          close={() => setJoining(null)}
        />
      )}
      {opened && !joining && (
        <Opening
          key={opened.id}
          screening={opened}
          movie={data?.movies.find(({ id }) => id === opened.movieId)}
          mine={mineOf(opened.id)}
          close={() => setOpened(undefined)}
        />
      )}
    </main>
  );
}
