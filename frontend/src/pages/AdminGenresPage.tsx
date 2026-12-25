import { ArrowLeft, Pencil } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { get, getAll, type Genre, type Movie } from "../api";
import { waiting } from "../components/AdminCinema";
import NameForm from "../components/NameForm";
import Poster, { posterOf } from "../components/Poster";
import Problem from "../components/Problem";
import { useLoad } from "../load";
import { white } from "../styles";

const shown = 4;

function Films({ movies }: { movies: Movie[] }) {
  if (!movies.length) return <p className="text-body-md text-text-secondary">Филм нест</p>;
  return (
    <div className="flex items-center gap-sm">
      <span className="sr-only">{movies.map(({ title }) => title).join(", ")}</span>
      {movies.slice(0, shown).map((movie) => (
        <div
          key={movie.id}
          aria-hidden
          className="aspect-2/3 w-[72px] min-w-0 overflow-hidden rounded-sm bg-surface-elevated *:text-label-sm [&>div]:p-xs *:wrap-anywhere"
        >
          <Poster movie={movie} />
        </div>
      ))}
      {movies.length > shown && (
        <span className="shrink-0 pl-xs text-title-md text-text-secondary">
          +{movies.length - shown}
        </span>
      )}
    </div>
  );
}

export default function AdminGenresPage() {
  const { data, error, retry } = useLoad(
    () => Promise.all([get<Genre[]>("genres"), getAll<Movie>("movies")]),
    [],
  );
  const [genreId, setGenreId] = useState<number | "new">();

  const [genres, movies] = data ?? [[], []];
  const filmsOf = (id?: number) =>
    movies
      .filter((movie) => movie.genres.some((genre) => genre.id === id))
      .sort((a, b) => Number(!posterOf(a)) - Number(!posterOf(b)));
  const genre = genres.find(({ id }) => id === genreId);
  const used = filmsOf(genre?.id).length > 0;

  return (
    <main className="flex w-full max-w-[1200px] flex-col gap-xl px-lg py-xl lg:gap-2xl lg:px-3xl lg:py-2xl">
      <div className="flex flex-col gap-xs">
        <Link
          to="/admin/movies"
          className="-mt-md inline-flex h-11 items-center gap-sm self-start text-label-lg text-text-secondary hover:text-primary"
        >
          <ArrowLeft size={18} aria-hidden />
          Филмҳо
        </Link>
        <div className="flex flex-col gap-lg sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-display-lg-mobile lg:text-headline-lg">Жанрҳо</h1>
          {data && (
            <button type="button" onClick={() => setGenreId("new")} className={`${white} shrink-0`}>
              Жанри нав
            </button>
          )}
        </div>
      </div>
      {error && <Problem text={error} retry={retry} />}
      {!data && !error && waiting}
      {data && !genres.length && (
        <p role="status" className="text-body-lg text-text-secondary">
          Ҳоло жанр нест
        </p>
      )}
      <ul className="grid gap-x-4xl gap-y-3xl empty:hidden md:grid-cols-2">
        {genres.map(({ id, name }) => {
          const films = filmsOf(id);
          return (
            <li key={id} className="group relative flex min-w-0 flex-col gap-md">
              <div className="flex items-end justify-between gap-lg">
                <h2 className="min-w-0 text-headline-md wrap-anywhere">
                  <button
                    type="button"
                    onClick={() => setGenreId(id)}
                    className="text-left after:absolute after:inset-0 group-hover:underline"
                  >
                    <span className="sr-only">Таҳрир: </span>
                    {name}
                    <Pencil
                      size={16}
                      aria-hidden
                      className="ml-sm inline text-text-secondary group-hover:text-primary"
                    />
                  </button>
                </h2>
                <p className="shrink-0 text-[40px] leading-none font-bold tabular-nums">
                  <span className="sr-only">Филмҳо: </span>
                  {films.length}
                </p>
              </div>
              <Films movies={films} />
            </li>
          );
        })}
      </ul>

      {(genre || genreId === "new") && (
        <NameForm
          path="genres"
          title={genre ? "Таҳрири жанр" : "Жанри нав"}
          item={genre}
          note={
            used
              ? "Жанр филм дорад, нест кардан намешавад"
              : "Тамошобинон жанрро дарҳол дар филтри филмҳо мебинанд"
          }
          question={genre && !used ? `Жанри «${genre.name}»-ро нест мекунед?` : undefined}
          reload={retry}
          close={() => setGenreId(undefined)}
        />
      )}
    </main>
  );
}
