import { useState, type FormEvent } from "react";
import { send, type Booking, type Seat, type Ticket } from "../api";
import { choice, dark, white } from "../styles";
import { useUser } from "../user";
import Clock from "./Clock";
import Confirm from "./Confirm";
import { saveSale } from "./Sold";
import TestCards from "./TestCards";
import { money } from "./TicketPaper";

const methods = [
  ["Cash", "Нақд"],
  ["TestCard", "Корти тестӣ"],
];

export function Rows({ seats }: { seats: Pick<Seat, "seatId" | "row" | "number">[] }) {
  return (
    <ul className="flex flex-col gap-sm">
      {[...new Set(seats.map(({ row }) => row))]
        .sort((a, b) => a - b)
        .map((row) => (
          <li key={row} className="flex gap-md text-title-md tabular-nums">
            <span className="shrink-0 leading-7">Қатор {row}</span>
            <span className="sr-only">, ҷой</span>
            <span className="flex flex-wrap gap-xs">
              {seats
                .filter((seat) => seat.row === row)
                .sort((a, b) => a.number - b.number)
                .map(({ seatId, number }) => (
                  <span
                    key={seatId}
                    className="flex h-7 min-w-7 items-center justify-center rounded-sm bg-amber px-xs text-label-lg font-bold text-on-amber"
                  >
                    {number}
                  </span>
                ))}
            </span>
          </li>
        ))}
    </ul>
  );
}

type MethodProps = { value: string; choose: (value: string) => void; autoFocus?: boolean };

export function PayMethod({ value: method, choose, autoFocus }: MethodProps) {
  return (
    <fieldset className="grid grid-cols-2 gap-sm">
      <legend className="mb-sm text-label-lg">Усули пардохт</legend>
      {methods.map(([value, name]) => (
        <label key={value} className={choice}>
          <input
            type="radio"
            name="method"
            value={value}
            autoFocus={autoFocus && value === "Cash"}
            checked={method === value}
            onChange={() => choose(value)}
            className="sr-only"
          />
          {name}
        </label>
      ))}
    </fieldset>
  );
}

type Props = {
  booking: Booking;
  reload: () => void;
  end: () => void;
  cancelled: () => void;
  paid: () => void;
};

export default function DeskPayment({ booking, reload, end, cancelled, paid }: Props) {
  const user = useUser()!;
  const [method, setMethod] = useState("Cash");
  const [card, setCard] = useState("ok");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [asking, setAsking] = useState(false);
  const { id, seats, ...film } = booking;

  async function act(run: () => Promise<void>) {
    setBusy(true);
    setFailure("");
    try {
      await run();
    } catch (reason) {
      setFailure((reason as Error).message);
      reload();
    }
    setBusy(false);
  }

  function pay(event: FormEvent) {
    event.preventDefault();
    act(async () => {
      const { amount, tickets } = await send<{ amount: number; tickets: Ticket[] }>(
        "POST",
        `payments/booking/${id}`,
        { method, testCard: method === "Cash" ? null : card },
      );
      const { movieTitle, cinemaName, hallName, startsAt } = film;
      saveSale({
        userId: user.id,
        bookingId: id,
        movieTitle,
        cinemaName,
        hallName,
        startsAt,
        amount,
        tickets,
      });
      paid();
    });
  }

  const cancel = () =>
    act(async () => {
      await send("DELETE", `bookings/${id}`);
      cancelled();
    });

  return (
    <form onSubmit={pay} className="flex flex-col gap-lg lg:gap-xl">
      <div className="flex items-start justify-between gap-lg">
        <Rows seats={seats} />
        <Clock until={booking.expiresAt} end={end} className="text-headline-md text-amber" />
      </div>
      <p className="text-display-lg tabular-nums">{money(booking.finalPrice)}</p>
      <PayMethod
        autoFocus
        value={method}
        choose={(value) => {
          setMethod(value);
          setFailure("");
        }}
      />
      {method === "TestCard" && <TestCards value={card} choose={setCard} />}
      {failure && (
        <p role="alert" className="text-label-lg text-brand-red">
          {failure}
        </p>
      )}
      <div className="flex flex-col gap-sm">
        <button disabled={busy} className={white}>
          Пардохт қабул шуд
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => (booking.userId ? setAsking(true) : cancel())}
          className={dark}
        >
          Бекор кардан
        </button>
      </div>
      {asking && (
        <Confirm
          text="Брони мизоҷро бекор мекунед?"
          note="Ҷойҳо озод мешаванд"
          yes="Бекор кардан"
          run={cancel}
          close={() => setAsking(false)}
        />
      )}
    </form>
  );
}
