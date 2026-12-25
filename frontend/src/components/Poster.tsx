import { useState } from "react";
import type { Movie } from "../api";

const local: Record<string, string> = {
  Coco: "coco",
  Gladiator: "gladiator",
  Inception: "inception",
  Interstellar: "interstellar",
  "La La Land": "la-la-land",
  "The Matrix": "matrix",
  Titanic: "titanic",
};

type Named = Pick<Movie, "title" | "posterUrl">;

export function posterOf({ posterUrl, title }: Named) {
  return posterUrl || (local[title] && `/films/${local[title]}.jpg`);
}

export function wideOf({ posterUrl, title }: Movie) {
  return !posterUrl && local[title] && `/films/${local[title]}-banner.jpg`;
}

export default function Poster({ movie }: { movie: Named }) {
  const [broken, setBroken] = useState("");
  const poster = posterOf(movie);

  if (!poster || poster === broken)
    return (
      <div
        aria-hidden
        className="flex size-full items-center justify-center p-md text-center text-title-lg text-text-secondary"
      >
        {movie.title}
      </div>
    );
  return (
    <img
      src={poster}
      alt=""
      loading="lazy"
      className="size-full object-cover"
      onError={() => setBroken(poster)}
    />
  );
}
