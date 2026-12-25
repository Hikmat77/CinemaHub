import { useState } from "react";
import { Link } from "react-router";
import type { Movie, Showtime } from "../api";
import { dayOf, timeOf } from "../time";
import { Rating } from "./FilmCard";
import Poster, { posterOf, wideOf } from "./Poster";

export type Showing = { movie: Movie; showtime: Showtime };

export default function Banner({ films }: { films: Showing[] }) {
  const [index, setIndex] = useState(0);
  const { movie, showtime } = films[index];
  const day = dayOf(showtime.startsAt);
  const wide = wideOf(movie);

  return (
    <section
      aria-label={movie.title}
      className="relative flex flex-col overflow-hidden rounded-md border border-border bg-panel lg:aspect-[1487/568] lg:justify-end lg:rounded-lg"
    >
      {posterOf(movie) && (
        <div
          className={`h-48 border-b border-border lg:absolute lg:inset-0 lg:h-full lg:border-0 ${wide ? "" : "lg:*:object-contain lg:*:object-right"}`}
        >
          {wide ? (
            <img src={wide} alt="" className="size-full object-cover" />
          ) : (
            <Poster movie={movie} />
          )}
        </div>
      )}
      <div className="relative flex flex-col gap-md p-lg lg:flex-row lg:items-end lg:justify-between lg:gap-xl lg:p-2xl">
        <div className="flex flex-col gap-md lg:text-shadow-lg/80">
          <div className="flex items-center justify-between lg:hidden">
            <span className="text-label-sm text-turquoise">{day} дар кино</span>
            <Rating value={movie.rating} />
          </div>
          <h2 className="text-display-lg-mobile lg:text-display-lg">{movie.title}</h2>
          <p className="text-body-md text-text-secondary lg:hidden">
            {[movie.genres[0]?.name, `${movie.durationMinutes} дақ`, showtime.cinemaName]
              .filter(Boolean)
              .join(" • ")}
          </p>
          <div className="hidden items-center gap-lg text-body-md tabular-nums lg:flex">
            <span>{movie.ageLimit}+</span>
            <span>{movie.durationMinutes} дақиқа</span>
            <span className="text-label-lg">
              {day}, {timeOf(showtime.startsAt)}
            </span>
          </div>
          {films.length > 1 && (
            <div className="-mx-xs -my-md hidden lg:flex">
              {films.map((film, number) => (
                <button
                  key={film.movie.id}
                  type="button"
                  aria-label={film.movie.title}
                  aria-current={number === index}
                  onClick={() => setIndex(number)}
                  className="group px-xs py-lg"
                >
                  <span className="block size-2 rounded-full bg-primary/40 group-hover:bg-primary/70 group-aria-current:w-6 group-aria-current:bg-primary" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-lg">
          <Link
            to={`/showtimes/${showtime.id}`}
            className="inline-flex h-12 grow items-center justify-center rounded-md bg-primary px-2xl text-label-lg text-on-primary hover:opacity-90"
          >
            <span className="lg:hidden">Харидани билет</span>
            <span className="hidden lg:inline">Интихоби ҷой</span>
          </Link>
          <Link
            to={`/showtimes/${showtime.id}/3d`}
            className="hidden h-12 items-center rounded-md border border-border-strong bg-surface-elevated px-2xl text-label-lg hover:border-text-secondary lg:inline-flex"
          >
            Зал дар 3D
          </Link>
        </div>
      </div>
    </section>
  );
}
