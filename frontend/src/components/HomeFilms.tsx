import { useEffect, useState } from "react";
import { Link } from "react-router";
import { get, getShowtimes, type Movie, type Showtime } from "../api";
import { useCity } from "../city";
import { useUser } from "../user";
import Banner, { type Showing } from "./Banner";
import FilmCard from "./FilmCard";
import { posterOf } from "./Poster";
import Problem from "./Problem";

const byPoster = (a: Movie, b: Movie) => Number(!posterOf(a)) - Number(!posterOf(b));

type Films = { showing: Showing[]; soon: Movie[] };

async function load(cityId?: number): Promise<Films> {
  const [movies, soon, showtimes] = await Promise.all([
    get<Movie[]>("movies?status=NowShowing&pageSize=100"),
    get<Movie[]>("movies?status=ComingSoon&pageSize=100"),
    getShowtimes(cityId),
  ]);

  const nearest = new Map<number, Showtime>();
  for (const showtime of showtimes) {
    const start = Date.parse(showtime.startsAt);
    const known = nearest.get(showtime.movieId);
    if (!known || start < Date.parse(known.startsAt)) nearest.set(showtime.movieId, showtime);
  }

  return {
    showing: movies
      .flatMap((movie) => {
        const showtime = nearest.get(movie.id);
        return showtime ? [{ movie, showtime }] : [];
      })
      .sort(
        (a, b) =>
          byPoster(a.movie, b.movie) ||
          Date.parse(a.showtime.startsAt) - Date.parse(b.showtime.startsAt) ||
          a.showtime.id - b.showtime.id,
      )
      .slice(0, 4),
    soon: soon.sort((a, b) => a.releaseDate.localeCompare(b.releaseDate)).slice(0, 4),
  };
}

function Skeleton() {
  return (
    <div role="status" aria-label="Бор мешавад" className="flex flex-col gap-2xl lg:gap-3xl">
      <div className="h-[380px] animate-pulse rounded-md bg-panel lg:aspect-[1487/568] lg:h-auto lg:rounded-lg" />
      <div className="grid grid-cols-2 gap-md md:grid-cols-4 lg:gap-xl">
        {[1, 2, 3, 4].map((key) => (
          <div key={key} className="aspect-1/2 animate-pulse rounded-md bg-panel" />
        ))}
      </div>
    </div>
  );
}

function Row({ title, movies }: { title: string; movies: Movie[] }) {
  if (!movies.length) return null;
  return (
    <section className="flex flex-col gap-lg lg:gap-xl">
      <h2 className="text-title-lg lg:text-headline-md">{title}</h2>
      <ul className="grid grid-cols-2 gap-md md:grid-cols-4 lg:gap-xl">
        {movies.map((movie) => (
          <li key={movie.id}>
            <FilmCard movie={movie} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function HomeFilms() {
  const userId = useUser()?.id;
  const [forYou, setForYou] = useState<Movie[]>([]);
  const { cities, city, error: cityError, retry } = useCity();
  const [films, setFilms] = useState<Films | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!cities) return;
    let current = true;
    setFilms(null);
    setError("");
    load(city?.id).then(
      (result) => current && setFilms(result),
      (reason: Error) => current && setError(reason.message),
    );
    return () => {
      current = false;
    };
  }, [cities, city?.id, attempt]);

  useEffect(() => {
    let current = true;
    setForYou([]);
    if (userId)
      get<Movie[]>("recommendations").then(
        (movies) => current && setForYou(movies.sort(byPoster).slice(0, 4)),
        () => {},
      );
    return () => {
      current = false;
    };
  }, [userId]);

  const problem = cityError || error;

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-2xl px-lg py-xl lg:gap-3xl lg:px-2xl lg:py-2xl">
      {problem ? (
        <div className="py-3xl">
          <Problem text={problem} retry={() => (cityError ? retry() : setAttempt(attempt + 1))} />
        </div>
      ) : !films ? (
        <Skeleton />
      ) : (
        <>
          {films.showing.length > 0 && <Banner films={films.showing} />}
          <Row title="Барои шумо" movies={forYou} />
          <section className="flex flex-col gap-lg lg:gap-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-title-lg lg:text-headline-md">Ҳоло дар кино</h2>
              <Link
                to="/movies"
                className="py-md text-label-lg text-text-secondary hover:text-on-background md:hidden"
              >
                Ҳамааш
              </Link>
            </div>
            {films.showing.length ? (
              <ul className="grid grid-cols-2 gap-md md:grid-cols-4 lg:gap-xl">
                {films.showing.map(({ movie, showtime }) => (
                  <li key={movie.id}>
                    <FilmCard movie={movie} showtime={showtime} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-body-lg text-text-secondary">Дар ин шаҳр ҳоло сеанс нест.</p>
            )}
          </section>
          <Row title="Ба наздикӣ" movies={films.soon} />
        </>
      )}
    </div>
  );
}
