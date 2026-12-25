import { useEffect, useRef } from "react";
import { Link } from "react-router";
import type { Movie, Screening } from "../api";
import { dark, white } from "../styles";
import { dayOf, timeOf } from "../time";
import { posterOf, wideOf } from "./Poster";

const lights = Array.from({ length: 28 }, (_, index) => ({
  left: `${(index * 37) % 100}%`,
  animationDelay: `${0.9 + (index % 7) * 0.12}s`,
  background: ["#ff2410", "#ffc065", "#3fe0d0", "#ffffff"][index % 4],
}));

type Props = { screening: Screening; movie?: Movie; mine: number; close: () => void };

export default function Opening({ screening, movie, mine, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current!.showModal(), []);
  const { movieTitle, cinemaName, hallName, startsAt, showtimeId } = screening;
  const image = movie && (wideOf(movie) || posterOf(movie));

  return (
    <dialog
      ref={dialog}
      aria-label="Сеанс кушода шуд!"
      onClose={close}
      className="h-dvh max-h-none w-full max-w-none overflow-hidden bg-background text-primary"
    >
      <div className="relative isolate flex h-full flex-col items-center justify-center gap-xl px-lg text-center">
        <div aria-hidden className="absolute inset-0 -z-10">
          {image && (
            <img src={image} alt="" className="opening-picture size-full object-cover opacity-60" />
          )}
          <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-background/30" />
        </div>
        <p className="opening-text text-title-lg text-amber">Одам ҷамъ шуд</p>
        <h2 className="opening-text text-[44px] leading-[1.1] font-bold tracking-tight lg:text-[88px]">
          Сеанс кушода шуд!
        </h2>
        <p className="opening-text text-body-lg tabular-nums lg:text-title-lg">
          {movieTitle}
          <br />
          {dayOf(startsAt)}, {timeOf(startsAt)}, {cinemaName}, {hallName}
        </p>
        <div className="opening-text flex flex-wrap justify-center gap-md">
          {mine > 0 ? (
            <Link to="/tickets" className={white}>
              Билетҳои ман
            </Link>
          ) : (
            showtimeId && (
              <Link to={`/showtimes/${showtimeId}`} className={white}>
                Интихоби ҷой
              </Link>
            )
          )}
          <button type="button" onClick={() => dialog.current!.close()} className={dark}>
            Пӯшидан
          </button>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {lights.map((style, index) => (
            <span key={index} style={style} className="opening-light" />
          ))}
          <span className="opening-curtain left-0 origin-left" />
          <span className="opening-curtain right-0 origin-right" />
        </div>
      </div>
    </dialog>
  );
}
