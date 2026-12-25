import { useState } from "react";
import { useSearchParams } from "react-router";
import { get, send, type Booking, type Showtime } from "../api";
import { useLoad } from "../load";
import { brief, isFull, maxSeats, useSeats } from "../seats";
import { chosen as active, dark, other, white } from "../styles";
import { dayOf, timeOf } from "../time";
import { waiting } from "./AdminCinema";
import DeskPayment, { Rows } from "./DeskPayment";
import Problem from "./Problem";
import SeatMap from "./SeatMap";
import { money } from "./TicketPaper";

type Props = { showtime: Showtime; go: (changes: Record<string, string>) => void };

export default function DeskSale({ showtime, go }: Props) {
  const [params] = useSearchParams();
  const hall = useSeats(showtime.id);
  const { plan, seats, total, best } = hall;
  const id = params.get("booking");
  const { data, error, retry } = useLoad(
    async () => (id ? get<Booking>(`bookings/${id}`) : null),
    [id],
  );
  const booking = data && String(data.id) === id ? data : null;
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [ended, setEnded] = useState("");
  const warning = failure || hall.warning;
  const current = { showtime: String(showtime.id) };

  async function hold() {
    setBusy(true);
    setFailure("");
    try {
      const made = await send<Booking>("POST", "bookings/cash-desk", {
        showtimeId: showtime.id,
        seatIds: seats.map(({ seatId }) => seatId),
      });
      go({ ...current, booking: String(made.id) });
    } catch (reason) {
      setFailure((reason as Error).message);
    }
    hall.retry();
    setBusy(false);
  }

  function again() {
    go(current);
    hall.retry();
  }

  if (!plan) return hall.error ? <Problem text={hall.error} retry={hall.retry} /> : waiting;

  const mine = booking?.seats.map(({ seatId }) => seatId) ?? [];
  const shown = {
    ...plan,
    seats: plan.seats.map((seat) =>
      id && mine.includes(seat.seatId) ? { ...seat, state: "Free" as const } : seat,
    ),
  };

  return (
    <div className="flex flex-col gap-xl lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div className="flex min-w-0 flex-col gap-lg">
        <div className="flex items-center justify-between gap-lg">
          <div className="min-w-0">
            <h2 className="text-title-lg wrap-anywhere">{showtime.movieTitle}</h2>
            <p className="text-body-md text-text-secondary tabular-nums">
              {dayOf(showtime.startsAt)}, {timeOf(showtime.startsAt)}, {showtime.hallName}
            </p>
          </div>
          {!id && (
            <button type="button" onClick={() => go({})} className={`${dark} shrink-0`}>
              Сеанси дигар
            </button>
          )}
        </div>
        <div inert={!!id} className={id ? "max-lg:hidden" : ""}>
          <SeatMap
            plan={shown}
            chosen={id ? shown.seats.filter(({ seatId }) => mine.includes(seatId)) : seats}
            toggle={(seat) => {
              setFailure("");
              hall.toggle(seat);
            }}
          />
        </div>
      </div>

      <section
        aria-label="Чек"
        className={`lg:sticky lg:top-xl lg:flex lg:flex-col lg:gap-xl lg:rounded-lg lg:border lg:border-border lg:bg-panel lg:p-xl ${id ? "" : "max-lg:contents"}`}
      >
        {id ? (
          booking?.status === "Pending" && ended !== id ? (
            <DeskPayment
              key={id}
              booking={booking}
              reload={retry}
              end={() => setEnded(id)}
              cancelled={again}
              paid={() => go({ done: id })}
            />
          ) : booking ? (
            <>
              <p role="alert" className="text-title-md max-lg:mb-lg">
                {booking.status === "Paid"
                  ? "Брон пардохт шудааст, вале билетҳо ба ин дастгоҳ нарасиданд. Ба администратор муроҷиат кунед."
                  : booking.status === "Cancelled"
                    ? "Брон бекор шудааст"
                    : "Вақти брон гузашт"}
              </p>
              <button
                type="button"
                onClick={booking.status === "Paid" ? () => go({}) : again}
                className={white}
              >
                {booking.status === "Paid" ? "Мизоҷи нав" : "Аз нав интихоб кардан"}
              </button>
            </>
          ) : error ? (
            <Problem text={error} retry={retry} />
          ) : (
            waiting
          )
        ) : isFull(plan) ? (
          <p className="text-title-md">Ҷойи холӣ нест</p>
        ) : (
          <>
            <div className="flex flex-col gap-md">
              <h3 className="text-title-md">Ҷойҳои беҳтарин</h3>
              <div className="grid grid-cols-4 gap-sm">
                {Array.from({ length: maxSeats }, (_, index) => index + 1).map((count) => (
                  <button
                    key={count}
                    type="button"
                    aria-label={`${count} ҷой`}
                    aria-pressed={best === count}
                    onClick={() => {
                      setFailure("");
                      hall.findBest(count);
                    }}
                    className={`h-11 rounded-sm border text-label-lg tabular-nums ${best === count ? active : other}`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
            <div className="max-lg:hidden">
              {seats.length ? (
                <Rows seats={seats} />
              ) : (
                <p className="text-body-md text-text-secondary">Ҷойро дар нақша интихоб кунед</p>
              )}
            </div>
            <div className="z-10 flex flex-col gap-md border-t border-border max-lg:sticky max-lg:bottom-0 max-lg:-mx-lg max-lg:bg-panel max-lg:p-lg lg:pt-lg">
              {warning && (
                <p role="alert" className="text-label-lg text-brand-red">
                  {warning}
                </p>
              )}
              <div className="flex items-center justify-between gap-md lg:flex-col lg:items-stretch lg:gap-lg">
                <p className="flex min-w-0 flex-col tabular-nums">
                  <span className="text-label-sm text-text-secondary lg:hidden">
                    {seats.length ? brief(seats) : "Ҷойро дар нақша интихоб кунед"}
                  </span>
                  <span className="text-title-lg lg:text-display-lg">{money(total)}</span>
                </p>
                <button
                  type="button"
                  disabled={busy || !seats.length}
                  onClick={hold}
                  className={`${white} shrink-0`}
                >
                  Банд кардан
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
