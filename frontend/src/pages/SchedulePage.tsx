import { useSearchParams } from "react-router";
import { getAll, getShowtimes, type Movie } from "../api";
import { useCity } from "../city";
import Filters from "../components/Filters";
import { posterOf } from "../components/Poster";
import Problem from "../components/Problem";
import { halls } from "../components/Showtimes";
import Stage from "../components/Stage";
import { useLoad } from "../load";
import { chip, chosen, other } from "../styles";
import { dateOfMoment } from "../time";

function Schedule({ cityId }: { cityId?: number }) {
  const [params, setParams] = useSearchParams();
  const { data, error, retry } = useLoad(
    () => Promise.all([getShowtimes(cityId), getAll<Movie>("movies")]),
    [],
  );

  if (error) return <Problem text={error} retry={retry} />;
  if (!data)
    return (
      <div
        role="status"
        aria-label="Бор мешавад"
        className="h-[480px] animate-pulse rounded-md bg-panel"
      />
    );

  const [all, movies] = data;
  if (!all.length)
    return <p className="text-body-lg text-text-secondary">Дар ин шаҳр ҳоло сеанс нест.</p>;

  function change(key: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  function valid<T extends string>(key: string, values: T[]) {
    return values.find((value) => value === params.get(key));
  }

  const cinemas = [...new Set(all.map(({ cinemaName }) => cinemaName))].sort();
  const cinema = valid("cinema", cinemas) ?? "";
  const inCinema = all.filter(({ cinemaName }) => !cinema || cinemaName === cinema);
  const types = (["Standard", "ThreeD", "Vip"] as const).filter((type) =>
    inCinema.some(({ hallType }) => hallType === type),
  );
  const type = valid("hall", types);
  const showtimes = inCinema.filter(({ hallType }) => !type || hallType === type);
  const days = [...new Set(showtimes.map(({ startsAt }) => dateOfMoment(startsAt)))];
  const day = valid("day", days) ?? days[0];
  const today = showtimes.filter(({ startsAt }) => dateOfMoment(startsAt) === day);
  const films = [...new Set(today.map(({ movieId }) => movieId))].flatMap(
    (id) => movies.find((movie) => movie.id === id) ?? [],
  );

  const middle = films.length >> 1;
  const nearest = films
    .map((movie, index) => ({ movie, index }))
    .sort(
      (a, b) =>
        Number(!posterOf(a.movie)) - Number(!posterOf(b.movie)) ||
        Math.abs(a.index - middle) - Math.abs(b.index - middle),
    )[0]?.index;
  const known = films.findIndex(({ id }) => String(id) === params.get("film"));
  const first = known < 0 ? nearest : known;

  return (
    <>
      <Filters
        days={days}
        day={day}
        chooseDay={(value) => change("day", value)}
        cinemas={cinemas}
        cinema={cinema}
        chooseCinema={(value) => change("cinema", value)}
      >
        {types.length > 1 && (
          <div role="group" aria-label="Толор" className="flex gap-sm">
            {types.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={type === value}
                onClick={() => change("hall", type === value ? "" : value)}
                className={`${chip} px-lg ${type === value ? chosen : other}`}
              >
                {halls[value]}
              </button>
            ))}
          </div>
        )}
      </Filters>
      {films.length > 0 && (
        <Stage
          key={`${day} ${cinema} ${type}`}
          films={films}
          showtimes={today}
          first={first}
          remember={(id) => change("film", String(id))}
        />
      )}
    </>
  );
}

export default function SchedulePage() {
  const { cities, city, error, retry } = useCity();
  return (
    <main className="relative isolate overflow-x-clip">
      <div className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col gap-xl px-lg py-xl lg:px-2xl">
        <h1 className="text-display-lg-mobile lg:text-headline-lg">Ҷадвали сеансҳо</h1>
        {error ? (
          <Problem text={error} retry={retry} />
        ) : (
          cities && <Schedule key={city?.id} cityId={city?.id} />
        )}
      </div>
    </main>
  );
}
