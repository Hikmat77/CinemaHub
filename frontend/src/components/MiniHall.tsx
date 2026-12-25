import { useState } from "react";
import { get, type Movie, type Seat, type SeatPlan, type Showtime } from "../api";
import { useLoad } from "../load";
import { summary } from "../seats";
import { posterOf, wideOf } from "./Poster";

type Props = { showtime: Showtime; plan: SeatPlan; chosen: Seat[]; banner?: boolean };

export const wide = "-mx-lg -mt-lg aspect-[5/2] max-h-[220px] lg:m-0";
const screen =
  "aspect-[5/2] w-[84%] max-w-[420px] [clip-path:polygon(0_0,100%_0,94%_100%,6%_100%)]";

export default function MiniHall({ showtime, plan, chosen, banner }: Props) {
  const { movieId, movieTitle } = showtime;
  const { data: movie, error } = useLoad(() => get<Movie>(`movies/${movieId}`), [movieId]);
  const [broken, setBroken] = useState("");
  const picture = movie && (wideOf(movie) || posterOf(movie));
  const shown = !!picture && picture !== broken;
  const { rowsCount, seatsPerRow, seats } = plan;

  return (
    <div className="flex flex-col gap-lg lg:h-[calc(100svh-136px)] lg:max-h-[760px] lg:min-h-[480px] lg:gap-2xl">
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden bg-surface-elevated lg:h-2/5 lg:max-h-none lg:w-auto lg:max-w-full lg:self-center lg:[clip-path:polygon(0_0,100%_0,94%_100%,6%_100%)] ${banner ? wide : `${screen} self-center`} ${banner && !shown && (movie || error) ? "max-lg:hidden" : ""}`}
      >
        {shown ? (
          <img
            src={picture}
            alt=""
            onError={() => setBroken(picture)}
            className="size-full object-cover"
          />
        ) : (
          (movie || error) && (
            <span aria-hidden className="px-3xl text-center text-title-lg lg:text-headline-lg">
              {movieTitle}
            </span>
          )
        )}
      </div>
      <svg
        role="img"
        aria-label={summary(chosen)}
        viewBox={`0 0 ${seatsPerRow * 40 - 8} ${rowsCount * 40 - 8}`}
        className={`min-h-0 w-[84%] max-w-[420px] self-center ${banner ? "max-lg:hidden" : ""} lg:w-full lg:max-w-none lg:flex-1`}
      >
        {seats.map((seat) => {
          const mine = chosen.includes(seat);
          const x = (seat.number - 1) * 40;
          const y = (seat.row - 1) * 40;
          return (
            <g key={seat.seatId}>
              <rect
                x={x}
                y={y}
                width="32"
                height="32"
                rx="7"
                className={
                  mine ? "fill-amber" : seat.state === "Free" ? "fill-seat-held" : "fill-panel"
                }
              />
              {mine && (
                <text
                  x={x + 16}
                  y={y + 21}
                  textAnchor="middle"
                  className="fill-on-amber text-[14px] font-bold"
                >
                  {seat.number}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
