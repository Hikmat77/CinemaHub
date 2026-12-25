import { CircleCheck } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { get, type Booking, type Ticket } from "../api";
import { useLoad } from "../load";
import { dark, white } from "../styles";
import Problem from "./Problem";
import TicketCard from "./TicketCard";

export default function Paid({ booking }: { booking: Booking }) {
  const { data, error, retry } = useLoad(() => get<Ticket[]>("tickets/my"), [booking.id]);
  const title = useRef<HTMLHeadingElement>(null);
  const tickets = data
    ?.filter(
      ({ status, showtimeId, row, number }) =>
        status === "Active" &&
        showtimeId === booking.showtimeId &&
        booking.seats.some((seat) => seat.row === row && seat.number === number),
    )
    .sort((a, b) => a.row - b.row || a.number - b.number);

  useEffect(() => {
    scrollTo(0, 0);
    title.current!.focus({ preventScroll: true });
  }, []);

  return (
    <div className="flex flex-1 flex-col gap-xl lg:flex-none">
      <div className="flex flex-col gap-sm">
        <h1
          ref={title}
          tabIndex={-1}
          className="flex items-center gap-md text-headline-md outline-none lg:text-headline-lg"
        >
          <CircleCheck aria-hidden className="size-7 shrink-0 text-turquoise lg:size-8" />
          Пардохт қабул шуд
        </h1>
        <p className="text-body-md text-text-secondary">
          Билетҳо ба почтаи шумо ҳам фиристода мешаванд
        </p>
      </div>

      {tickets ? (
        <ul className="flex flex-col gap-md">
          {tickets.map((ticket) => (
            <li key={ticket.id}>
              <TicketCard ticket={ticket} />
            </li>
          ))}
        </ul>
      ) : error ? (
        <Problem text={error} retry={retry} />
      ) : (
        <div
          role="status"
          aria-label="Бор мешавад"
          className="h-[138px] animate-pulse rounded-md bg-panel"
        />
      )}

      <div className="sticky bottom-0 z-10 -mx-lg mt-auto flex gap-sm border-t border-border bg-background p-lg lg:static lg:m-0 lg:border-0 lg:p-0">
        <Link to="/tickets" className={`${white} grow px-sm! whitespace-nowrap`}>
          Билетҳои ман
        </Link>
        <Link
          to={`/bar?cinema=${encodeURIComponent(booking.cinemaName)}`}
          className={`${dark} grow px-sm! whitespace-nowrap`}
        >
          Фармоиш аз бар
        </Link>
      </div>
    </div>
  );
}
