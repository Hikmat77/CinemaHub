import { Star } from "lucide-react";
import { Link } from "react-router";
import type { Movie, Showtime } from "../api";
import { dateOf, dayOf, timeOf } from "../time";
import Poster from "./Poster";

export function Rating({ value }: { value: number }) {
  if (!value) return null;
  return (
    <span className="inline-flex items-center gap-xs text-label-lg text-amber tabular-nums">
      <Star size={16} aria-label="Баҳо" />
      {value.toFixed(1)}
    </span>
  );
}

export default function FilmCard({ movie, showtime }: { movie: Movie; showtime?: Showtime }) {
  const day = showtime && dayOf(showtime.startsAt);
  return (
    <Link
      to={`/movies/${movie.id}`}
      className="flex h-full flex-col overflow-hidden rounded-md border border-border bg-panel hover:border-text-secondary"
    >
      <div className="aspect-2/3 overflow-hidden bg-surface-elevated">
        <Poster movie={movie} />
      </div>
      <div className="flex grow flex-col justify-between gap-sm p-md lg:p-lg">
        <h3 className="text-title-md">{movie.title}</h3>
        <div className="flex items-center justify-between text-label-sm text-text-secondary tabular-nums">
          <span>{movie.ageLimit}+</span>
          {movie.status === "ComingSoon" ? (
            <span>{dateOf(movie.releaseDate)}</span>
          ) : (
            <Rating value={movie.rating} />
          )}
        </div>
        {showtime && (
          <div className="border-t border-border pt-sm text-label-lg tabular-nums">
            {day !== "Имрӯз" && `${day}, `}
            {timeOf(showtime.startsAt)}
          </div>
        )}
      </div>
    </Link>
  );
}
