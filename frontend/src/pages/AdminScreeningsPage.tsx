import { useState, type ReactNode } from "react";
import { getAll, send, serverNow, type Movie, type Screening } from "../api";
import { waiting } from "../components/AdminCinema";
import ApproveScreening from "../components/ApproveScreening";
import Confirm from "../components/Confirm";
import { CinemaFilter, useFilter } from "../components/Period";
import Poster from "../components/Poster";
import Problem from "../components/Problem";
import { money } from "../components/TicketPaper";
import { useLoad } from "../load";
import { isSuper } from "../people";
import { dark, white } from "../styles";
import { dayOf, timeOf } from "../time";
import { useUser } from "../user";

const isAhead = ({ startsAt }: Screening) => Date.parse(startsAt) > serverNow();

type CardProps = { screening: Screening; movies: Movie[]; children: ReactNode };

function Card({ screening, movies, children }: CardProps) {
  const { movieId, movieTitle, cinemaName, startsAt } = screening;
  const movie = movies.find(({ id }) => id === movieId);
  return (
    <li className="flex gap-lg sm:gap-xl">
      <div
        aria-hidden
        className="aspect-2/3 w-24 shrink-0 self-start overflow-hidden rounded-md bg-surface-elevated *:text-label-lg sm:w-36"
      >
        <Poster movie={movie ?? { title: movieTitle, posterUrl: null }} />
      </div>
      <div className="flex min-w-0 grow flex-col gap-md">
        <div>
          <h3 className="text-title-lg wrap-anywhere lg:text-headline-md">{movieTitle}</h3>
          <p className="text-title-md text-text-secondary tabular-nums">
            {dayOf(startsAt)}, {timeOf(startsAt)}
          </p>
          <p className="text-body-md text-text-secondary">{cinemaName}</p>
        </div>
        {children}
      </div>
    </li>
  );
}

function Progress({ screening }: { screening: Screening }) {
  const { collectedSeats, minSeats, hallName, pricePerSeat, deadline, status } = screening;
  const opened = status === "Confirmed";
  const share = opened ? 1 : Math.min(collectedSeats / minSeats!, 1);
  return (
    <div className="flex flex-col gap-sm tabular-nums">
      <p>
        <span className="text-display-lg">{collectedSeats}</span>
        <span className="text-title-lg text-text-secondary"> аз {minSeats} ҷой</span>
      </p>
      <span aria-hidden className="h-2 overflow-hidden rounded-full bg-surface-elevated">
        <span
          className={`block h-full ${opened ? "bg-turquoise" : "bg-brand-red"}`}
          style={{ width: `${share * 100}%` }}
        />
      </span>
      <p className="text-label-lg">
        {opened ? "Сеанс кушода шуд" : `То ${dayOf(deadline!)}, ${timeOf(deadline!)}`}
      </p>
      <p className="text-body-md text-text-secondary">
        {hallName}, {money(pricePerSeat!)}
      </p>
    </div>
  );
}

export default function AdminScreeningsPage() {
  const me = useUser()!;
  const { params } = useFilter();
  const cinemaId = isSuper(me) ? (params.get("cinema") ?? "") : (me.cinemaId ?? 0);
  const { data, error, retry } = useLoad(async () => {
    const load = (status: Screening["status"]) =>
      getAll<Screening>(`screenings?cinemaId=${cinemaId}&status=${status}`);
    const [movies, proposed, collecting, confirmed] = await Promise.all([
      getAll<Movie>("movies"),
      load("Proposed"),
      load("Collecting"),
      load("Confirmed"),
    ]);
    return { movies, proposed, running: [...collecting, ...confirmed.filter(isAhead)] };
  }, [cinemaId]);
  const [approving, setApproving] = useState<Screening | null>(null);
  const [rejecting, setRejecting] = useState<Screening | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  async function reject(id: number) {
    setBusy(true);
    setFailure("");
    try {
      await send<Screening>("PATCH", `screenings/${id}/reject`);
    } catch (reason) {
      setFailure((reason as Error).message);
    }
    setBusy(false);
    retry();
  }

  const { movies, proposed, running } = data ?? { movies: [], proposed: [], running: [] };

  return (
    <main className="flex w-full max-w-[1200px] flex-col gap-2xl px-lg py-xl lg:px-3xl lg:py-2xl">
      <div className="flex flex-col gap-md sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-display-lg-mobile lg:text-headline-lg">Сеанси мардумӣ</h1>
        <CinemaFilter />
      </div>
      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        waiting
      ) : (
        <>
          <section className="flex flex-col gap-xl">
            <h2 className="text-title-lg lg:text-headline-md">Пешниҳодҳои нав</h2>
            {failure && (
              <p role="alert" className="text-label-lg text-brand-red">
                {failure}
              </p>
            )}
            {proposed.length ? (
              <ul className="grid gap-x-3xl gap-y-2xl xl:grid-cols-2">
                {proposed.map((screening) => (
                  <Card key={screening.id} screening={screening} movies={movies}>
                    {!isAhead(screening) && (
                      <p className="text-label-lg text-amber">
                        Вақташ гузашт, қабул кардан намешавад
                      </p>
                    )}
                    <div className="mt-auto flex flex-wrap gap-md max-sm:*:w-full">
                      {isAhead(screening) && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setApproving(screening)}
                          className={white}
                        >
                          Қабул кардан
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setRejecting(screening)}
                        className={dark}
                      >
                        Рад кардан
                      </button>
                    </div>
                  </Card>
                ))}
              </ul>
            ) : (
              <p role="status" className="text-body-lg text-text-secondary">
                Пешниҳоди нав нест
              </p>
            )}
          </section>
          {running.length > 0 && (
            <section className="flex flex-col gap-xl">
              <h2 className="text-title-lg lg:text-headline-md">Ҷамъоварӣ</h2>
              <ul className="grid gap-x-3xl gap-y-2xl xl:grid-cols-2">
                {running.map((screening) => (
                  <Card key={screening.id} screening={screening} movies={movies}>
                    <Progress screening={screening} />
                  </Card>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
      {approving && (
        <ApproveScreening screening={approving} reload={retry} close={() => setApproving(null)} />
      )}
      {rejecting && (
        <Confirm
          text={`Пешниҳоди «${rejecting.movieTitle}»-ро рад мекунед?`}
          note="Ба тамошобин огоҳӣ меравад. Баргардонидан намешавад."
          yes="Рад кардан"
          run={() => reject(rejecting.id)}
          close={() => setRejecting(null)}
        />
      )}
    </main>
  );
}
