import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import type { Movie, Showtime } from "../api";
import { timeOf } from "../time";
import { Rating } from "./FilmCard";
import Poster, { posterOf, wideOf } from "./Poster";
import { Discount, halls, priceOf } from "./Showtimes";

const arrow =
  "absolute top-1/2 z-20 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full border border-border-strong bg-background/70 hover:border-primary disabled:invisible lg:flex";

export function Pass({ showtime, room }: { showtime: Showtime; room?: number }) {
  const { id, startsAt, hallName, hallType, discountPercent } = showtime;
  const vip = hallType === "Vip";
  return (
    <Link
      to={`/showtimes/${id}${room ? `?room=${room}` : ""}`}
      className="group flex h-[88px] w-[272px] text-left"
    >
      <span className="pass-main flex grow flex-col justify-center gap-xs rounded-l-md border-r-2 border-dashed border-background bg-surface-elevated pl-lg group-hover:bg-border">
        <span className="flex items-center gap-sm">
          <span className="text-display-lg-mobile tabular-nums">{timeOf(startsAt)}</span>
          <Discount percent={discountPercent} />
        </span>
        <span className={`text-label-lg ${vip ? "text-brand-red" : "text-text-secondary"}`}>
          {hallName}, {halls[hallType]}
        </span>
      </span>
      <span
        className={`pass-stub flex w-24 shrink-0 origin-bottom-left flex-col items-center justify-center rounded-r-md transition-transform duration-200 motion-safe:group-hover:translate-x-1.5 motion-safe:group-hover:rotate-6 ${vip ? "bg-brand-red text-on-brand-red" : "bg-primary text-on-primary"}`}
      >
        <span className="text-display-lg-mobile tabular-nums">{priceOf(showtime)}</span>
        <span className="text-label-sm">сомонӣ</span>
      </span>
    </Link>
  );
}

export function Backdrop({ films, active }: { films: Movie[]; active: number }) {
  return (
    <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[720px] overflow-hidden">
      {films.map((movie, index) => {
        const wide = wideOf(movie);
        const image = wide || posterOf(movie);
        return (
          image &&
          Math.abs(index - active) < 2 && (
            <img
              key={movie.id}
              src={image}
              alt=""
              className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${wide ? "" : "scale-110 blur-2xl"} ${index === active ? "opacity-60" : "opacity-0"}`}
            />
          )
        );
      })}
      <div className="absolute inset-0 bg-linear-to-b from-background/70 via-background/20 to-background" />
    </div>
  );
}

type Props = {
  films: Movie[];
  showtimes: Showtime[];
  first: number;
  remember: (id: number) => void;
};

export default function Stage({ films, showtimes, first, remember }: Props) {
  const row = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(first);
  const navigate = useNavigate();
  const movie = films[active];
  const own = showtimes.filter(({ movieId }) => movieId === movie.id);
  const cinemas = [...new Set(own.map(({ cinemaName }) => cinemaName))].sort();

  const step = () => (row.current!.children[0] as HTMLElement).offsetWidth;

  useEffect(() => {
    row.current!.scrollTo({ left: first * step(), behavior: "instant" });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => remember(movie.id), 400);
    return () => clearTimeout(timer);
  }, [movie.id]);

  function show(index: number) {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.current!.scrollTo({ left: index * step(), behavior: calm ? "instant" : "smooth" });
  }

  function follow() {
    const index = Math.round(row.current!.scrollLeft / step());
    setActive(Math.min(Math.max(index, 0), films.length - 1));
  }

  return (
    <>
      <Backdrop films={films} active={active} />
      <div className="relative -mx-lg lg:-mx-2xl">
        <ul
          ref={row}
          onScroll={follow}
          className="relative flex snap-x snap-mandatory overflow-x-auto px-[calc(50%-75px)] py-md lg:px-[calc(50%-85px)]"
        >
          {films.map((film, index) => (
            <li key={film.id} className="stage-film w-[150px] shrink-0 snap-center lg:w-[170px]">
              <button
                type="button"
                aria-label={film.title}
                aria-current={index === active}
                onClick={() => (index === active ? navigate(`/movies/${film.id}`) : show(index))}
                className={`stage-poster relative -mx-md block aspect-2/3 w-[calc(100%+24px)] overflow-hidden rounded-md border bg-surface-elevated shadow-[0_24px_48px_#000c] ${index === active ? "border-primary" : "border-border-strong"}`}
              >
                <Poster movie={film} />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          aria-label="Филми пештара"
          disabled={active === 0}
          onClick={() => show(active - 1)}
          className={`${arrow} left-2xl`}
        >
          <ChevronLeft size={24} />
        </button>
        <button
          type="button"
          aria-label="Филми оянда"
          disabled={active === films.length - 1}
          onClick={() => show(active + 1)}
          className={`${arrow} right-2xl`}
        >
          <ChevronRight size={24} />
        </button>
      </div>

      <section className="flex min-h-[340px] flex-col items-center gap-lg text-center">
        <div className="flex flex-col items-center gap-xs">
          <h2
            aria-live="polite"
            className="text-display-lg-mobile wrap-anywhere lg:text-headline-lg"
          >
            <Link to={`/movies/${movie.id}`} className="hover:underline">
              {movie.title}
            </Link>
          </h2>
          <p className="flex flex-wrap items-center justify-center gap-x-md text-body-md text-text-secondary">
            <Rating value={movie.rating} />
            <span>{movie.genres.map(({ name }) => name).join(", ")}</span>
            <span>{movie.durationMinutes} дақиқа</span>
            <span>{movie.ageLimit}+</span>
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-xl lg:gap-3xl">
          {cinemas.map((name) => (
            <div key={name} className="flex flex-col gap-sm">
              <h3 className="flex items-center justify-center gap-xs text-label-lg">
                <MapPin size={16} aria-hidden className="text-text-secondary" />
                {name}
              </h3>
              <ul className="flex flex-wrap justify-center gap-md">
                {own
                  .filter(({ cinemaName }) => cinemaName === name)
                  .map((showtime) => (
                    <li key={showtime.id} className="flex">
                      <Pass showtime={showtime} />
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
