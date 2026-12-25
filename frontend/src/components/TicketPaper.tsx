import { useState, type ReactNode } from "react";
import { get, type Movie, type Showtime, type Ticket } from "../api";
import { useLoad } from "../load";
import { dateOfMoment, timeOf } from "../time";
import { posterOf, wideOf } from "./Poster";

const notch = "absolute size-[18px] rounded-full bg-background";
export const money = (sum: number) => `${sum.toLocaleString("ru")} сомонӣ`;

function Picture({ showtimeId }: { showtimeId: number }) {
  const { data: movie, error } = useLoad(async () => {
    const { movieId } = await get<Showtime>(`showtimes/${showtimeId}`);
    return get<Movie>(`movies/${movieId}`);
  }, [showtimeId]);
  const [broken, setBroken] = useState(false);
  const picture = movie && (wideOf(movie) || posterOf(movie));

  if (broken || error || (movie && !picture)) return null;
  return (
    <div className="aspect-[5/2] overflow-hidden rounded-tl-[11px] bg-surface-elevated max-lg:hidden">
      {picture && (
        <img
          src={picture}
          alt=""
          onError={() => setBroken(true)}
          className="size-full object-cover"
        />
      )}
    </div>
  );
}

export default function TicketPaper({ ticket, children }: { ticket: Ticket; children: ReactNode }) {
  const { startsAt, row, number } = ticket;
  return (
    <article className="flex flex-col-reverse rounded-md border border-border bg-panel tabular-nums lg:flex-row">
      <div className="flex min-w-0 grow flex-col lg:w-0">
        <Picture showtimeId={ticket.showtimeId} />
        <div className="flex grow flex-col justify-center gap-lg p-lg lg:p-2xl">
          <h2 className="text-headline-md wrap-anywhere lg:text-headline-lg">
            {ticket.movieTitle}
          </h2>
          <dl className="grid grid-cols-2 gap-lg text-title-md [&_dt]:mb-xs [&_dt]:text-label-sm [&_dt]:text-text-secondary">
            <div>
              <dt>Сана ва вақт</dt>
              <dd>
                {dateOfMoment(startsAt)}, {timeOf(startsAt)}
              </dd>
            </div>
            <div>
              <dt>Кинотеатр</dt>
              <dd>
                {ticket.cinemaName}, {ticket.hallName}
              </dd>
            </div>
            <div>
              <dt>Ҷой</dt>
              <dd className="flex items-center gap-sm">
                Қатор {row}
                <span className="sr-only">, ҷой</span>
                <span className="flex h-7 min-w-7 items-center justify-center rounded-sm bg-amber px-xs text-label-lg font-bold text-on-amber">
                  {number}
                </span>
              </dd>
            </div>
            <div>
              <dt>Нарх</dt>
              <dd>{money(ticket.pricePaid)}</dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="relative flex shrink-0 flex-col items-center justify-center rounded-t-[11px] border-b-2 border-dashed border-border-strong bg-primary p-md pb-xl text-center text-on-primary lg:w-[360px] lg:rounded-l-none lg:rounded-r-[11px] lg:border-b-0 lg:border-l-2 lg:p-xl">
        <span
          aria-hidden
          className={`${notch} -left-[10px] max-lg:-bottom-[10px] lg:-top-[10px]`}
        />
        <span
          aria-hidden
          className={`${notch} -bottom-[10px] max-lg:-right-[10px] lg:-left-[10px]`}
        />
        {children}
      </div>
    </article>
  );
}
