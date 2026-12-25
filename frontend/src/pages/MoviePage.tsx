import { Play } from "lucide-react";
import { useRef } from "react";
import { useParams } from "react-router";
import { get, type Movie } from "../api";
import { useCity } from "../city";
import BackHeader from "../components/BackHeader";
import { Rating } from "../components/FilmCard";
import Poster, { posterOf, wideOf } from "../components/Poster";
import Problem from "../components/Problem";
import Reviews from "../components/Reviews";
import Showtimes from "../components/Showtimes";
import { useLoad } from "../load";
import { dateOf } from "../time";

export default function MoviePage() {
  const id = Number(useParams().id);
  const { cities, city, error: cityError, retry: retryCity } = useCity();
  const { data, error, retry } = useLoad(() => get<Movie>(`movies/${id}`), [id]);
  const showtimes = useRef<HTMLElement>(null);
  const movie = data?.id === id ? data : null;
  const wide = movie && wideOf(movie);

  return (
    <>
      <BackHeader title={movie?.title ?? "Филм"} to="/movies" />
      <main className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col gap-2xl px-lg pb-2xl lg:gap-3xl lg:px-2xl lg:pt-2xl">
        {error ? (
          <div className="pt-2xl lg:pt-0">
            <Problem text={error} retry={retry} />
          </div>
        ) : !movie ? (
          <div
            role="status"
            aria-label="Бор мешавад"
            className="-mx-lg h-96 animate-pulse bg-panel lg:mx-0 lg:h-[660px] lg:rounded-lg"
          />
        ) : (
          <>
            <section className="-mx-lg overflow-hidden lg:mx-0 lg:rounded-lg lg:border lg:border-border lg:bg-panel">
              {posterOf(movie) && (
                <div
                  className={`h-52 border-b border-border bg-surface-elevated lg:aspect-[1487/568] lg:h-auto ${wide ? "" : "*:object-contain"}`}
                >
                  {wide ? (
                    <img src={wide} alt="" className="size-full object-cover" />
                  ) : (
                    <Poster movie={movie} />
                  )}
                </div>
              )}
              <div className="flex flex-col px-lg pt-xl lg:flex-row lg:gap-xl lg:items-end lg:justify-between lg:p-2xl">
                <div className="flex lg:max-w-[672px] flex-col gap-md">
                  <div className="flex items-start justify-between gap-lg lg:items-center lg:justify-start">
                    <h1 className="text-display-lg-mobile wrap-anywhere lg:text-display-lg">
                      {movie.title}
                    </h1>
                    {movie.rating > 0 && (
                      <span className="inline-flex h-8 shrink-0 items-center rounded-xs border border-border bg-background px-md">
                        <Rating value={movie.rating} />
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-lg gap-y-xs text-body-md text-text-secondary tabular-nums">
                    <span>{movie.ageLimit}+</span>
                    <span>{movie.durationMinutes} дақиқа</span>
                    <span>{movie.language}</span>
                    <span>{movie.genres.map(({ name }) => name).join(", ")}</span>
                    <span>{dateOf(movie.releaseDate)}</span>
                  </div>
                  {movie.director && <p className="text-body-md">Коргардон: {movie.director}</p>}
                  {movie.description && (
                    <p className="text-body-md wrap-anywhere whitespace-pre-line text-text-secondary">
                      {movie.description}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 gap-lg empty:hidden">
                  {movie.status === "NowShowing" && (
                    <button
                      type="button"
                      onClick={() => showtimes.current?.scrollIntoView()}
                      className="hidden h-12 rounded-md bg-primary px-2xl text-label-lg text-on-primary hover:opacity-90 lg:block"
                    >
                      Интихоби ҷой
                    </button>
                  )}
                  {movie.trailerUrl && /^https?:/.test(movie.trailerUrl) && (
                    <a
                      href={movie.trailerUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-xl inline-flex h-12 grow items-center justify-center gap-sm lg:mt-0 rounded-md border border-border-strong bg-surface-elevated px-2xl text-label-lg hover:border-text-secondary"
                    >
                      <Play size={18} aria-hidden />
                      Трейлер
                    </a>
                  )}
                </div>
              </div>
            </section>

            <section ref={showtimes} className="flex scroll-mt-[104px] flex-col gap-lg lg:gap-xl">
              <h2 className="text-title-lg lg:text-headline-md">Сеансҳо</h2>
              {cityError ? (
                <Problem text={cityError} retry={retryCity} />
              ) : (
                cities && <Showtimes key={`${id} ${city?.id}`} movieId={id} cityId={city?.id} />
              )}
            </section>

            <section className="flex flex-col gap-lg lg:gap-xl">
              <h2 className="text-title-lg lg:text-headline-md">Отзывҳо</h2>
              <Reviews key={id} movie={movie} changed={retry} />
            </section>
          </>
        )}
      </main>
    </>
  );
}
