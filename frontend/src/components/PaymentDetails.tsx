import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { get, send, type Booking, type Payment } from "../api";
import { useLoad } from "../load";
import { maxSeats, summary } from "../seats";
import { choice, field, red } from "../styles";
import { dayOf, timeOf } from "../time";
import Confirm from "./Confirm";
import Dialog from "./Dialog";
import Row from "./Row";
import { money } from "./TicketPaper";

const results = {
  Booking: "Билетҳо бекор мешаванд, ҷойҳо холӣ мешаванд.",
  ScreeningPledge: "Билетҳо бекор мешаванд, ҷойҳо холӣ мешаванд.",
  TicketListing: "Билети харидор бекор мешавад, ҷой холӣ мешавад.",
  FoodOrder:
    "Агар фармоиш ҳанӯз дода нашуда бошад, он бекор мешавад ва маҳсулот ба анбор бармегардад.",
};

export const purposes = {
  Booking: "Билетҳо",
  ScreeningPledge: "Сеанси мардумӣ",
  TicketListing: "Бозори билет",
  FoodOrder: "Бар",
};

type Props = { payment: Payment; reload: () => void; close: () => void };

function Refund({ payment, reload, close }: Props) {
  const remaining = Math.round((payment.amount - payment.refundedAmount) * 100) / 100;
  const [all, setAll] = useState(true);
  const [sum, setSum] = useState("");
  const [reason, setReason] = useState("");
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const amount = all ? remaining : Number(sum.replace(",", ".")) || 0;

  function ask(event: FormEvent) {
    event.preventDefault();
    if (amount <= 0) return setError("Маблағ бояд аз 0 зиёд бошад");
    if (amount > remaining) return setError(`Зиёда аз ${money(remaining)} намешавад`);
    if (!reason.trim()) return setError("Сабаб ҳатмист");
    setError("");
    setAsking(true);
  }

  async function refund() {
    setBusy(true);
    try {
      await send<Payment>("POST", `payments/${payment.id}/refund`, {
        amount,
        reason: reason.trim(),
      });
      close();
    } catch (failure) {
      setError((failure as Error).message);
      setBusy(false);
    }
    reload();
  }

  return (
    <form
      onSubmit={ask}
      noValidate
      className="flex flex-col gap-lg border-t border-border pt-lg tabular-nums"
    >
      <h3 className="text-title-md">Баргардонидани пул</h3>
      <div className="grid grid-cols-2 gap-sm">
        {[[true, "Ҳамааш"] as const, [false, "Як қисм"] as const].map(([value, text]) => (
          <label key={text} className={choice}>
            <input
              type="radio"
              name="all"
              checked={all === value}
              onChange={() => setAll(value)}
              className="sr-only"
            />
            {text}
          </label>
        ))}
      </div>
      {!all && (
        <Row id="sum" label={`Маблағ, то ${money(remaining)}`}>
          <input
            id="sum"
            inputMode="decimal"
            autoComplete="off"
            value={sum}
            onChange={(event) => setSum(event.target.value)}
            className={field}
          />
        </Row>
      )}
      <Row id="reason" label={payment.userId ? "Сабаб (харидор онро мебинад)" : "Сабаб"}>
        <input
          id="reason"
          autoComplete="off"
          maxLength={500}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          className={field}
        />
      </Row>
      <p className="-mt-xs text-body-md text-text-secondary">
        {amount === remaining ? results[payment.purpose] : "Билетҳо ва фармоиш мемонанд."}
      </p>
      {error && (
        <p role="alert" className="text-label-lg text-brand-red">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className={red}>
        Баргардонидан
      </button>
      {asking && (
        <Confirm
          text={`${money(amount)}-ро бармегардонед?`}
          note={`${amount === remaining ? results[payment.purpose] : "Билетҳо ва фармоиш мемонанд."} Инро бекор кардан намешавад.`}
          yes="Баргардонидан"
          run={refund}
          close={() => setAsking(false)}
        />
      )}
    </form>
  );
}

export default function PaymentDetails(props: Props) {
  const { payment, close } = props;
  const { id, purpose, referenceId, userId, amount, refundedAmount, method, paidAt } = payment;
  const { data: booking } = useLoad(
    async () => (purpose === "Booking" ? get<Booking>(`bookings/${referenceId}`) : null),
    [id],
  );
  const facts = [
    ["Вақт", `${dayOf(paidAt)}, ${timeOf(paidAt)}`],
    ["Кинотеатр", payment.cinemaName],
    ["Тарз", method === "Cash" ? "Нақд" : "Корт"],
    ...(refundedAmount ? [["Баргашт", money(refundedAmount)]] : []),
  ];

  return (
    <Dialog title={`Пардохти № ${id}`} close={close}>
      <div className="flex flex-col gap-xs">
        <p className="text-body-lg text-text-secondary">{purposes[purpose]}</p>
        <p className="text-[40px] leading-tight font-bold tabular-nums">{money(amount)}</p>
        {booking && (
          <p className="text-body-lg wrap-anywhere tabular-nums">
            <span className="text-title-md">{booking.movieTitle}</span>
            <br />
            {dayOf(booking.startsAt)}, {timeOf(booking.startsAt)}, {booking.hallName}
            <br />
            {booking.seats.length > maxSeats
              ? `${booking.seats.length} ҷой`
              : summary(booking.seats)}
          </p>
        )}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-xl gap-y-xs text-body-lg tabular-nums [&_dt]:text-text-secondary">
        {facts.map(([name, value]) => (
          <div key={name} className="contents">
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {userId && (
        <Link
          to={`/admin/users/${userId}`}
          className="-my-sm self-start py-sm text-label-lg underline underline-offset-4"
        >
          Харидорро дидан
        </Link>
      )}
      {amount > refundedAmount && <Refund {...props} />}
    </Dialog>
  );
}
