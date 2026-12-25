import { Minus, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { send, type MyPledge, type Screening } from "../api";
import { dark, white } from "../styles";
import { dayOf, timeOf } from "../time";
import Dialog from "./Dialog";
import TestCards from "./TestCards";

const maxSeats = 8;
const round =
  "inline-flex size-12 items-center justify-center rounded-sm border border-border-strong bg-surface-elevated enabled:hover:border-text-secondary disabled:opacity-50";

type Props = { screening: Screening; done: () => void; close: () => void };

export default function Pledge({ screening, done, close }: Props) {
  const { id, movieTitle, cinemaName, startsAt, deadline, pricePerSeat } = screening;
  const [seats, setSeats] = useState(1);
  const [testCard, setTestCard] = useState("ok");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pledge, setPledge] = useState<MyPledge | null>(null);

  async function pay(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      setPledge(
        await send<MyPledge>("POST", `screenings/${id}/pledges`, { seatsCount: seats, testCard }),
      );
      done();
    } catch (reason) {
      setError((reason as Error).message);
    }
    setBusy(false);
  }

  if (pledge) {
    const opened = pledge.screeningStatus === "Confirmed";
    return (
      <Dialog title={opened ? "Сеанс кушода шуд!" : "Пул қабул шуд"} close={close}>
        <p role="status" className="text-body-lg">
          {opened
            ? `Ҷойҳо пур шуданд. Билетҳои шумо омодаанд: ${pledge.seatsCount}.`
            : `Шумо ${pledge.seatsCount} ҷой гирифтед. Вақте сеанс кушода мешавад, билетҳо худкор меоянд.`}
        </p>
        <div className="flex flex-wrap gap-md">
          {opened && (
            <Link to="/tickets" className={white}>
              Билетҳои ман
            </Link>
          )}
          <form method="dialog">
            <button className={opened ? dark : white}>Фаҳмо</button>
          </form>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog title="Ҷой гирифтан" close={close}>
      <form onSubmit={pay} className="flex flex-col gap-xl">
        <div className="flex flex-col gap-xs">
          <p className="text-headline-md wrap-anywhere">{movieTitle}</p>
          <p className="text-body-md text-text-secondary">
            {cinemaName}, {dayOf(startsAt)}, {timeOf(startsAt)}
          </p>
        </div>
        <div className="flex items-center justify-between gap-md">
          <span className="text-label-lg">Шумораи ҷойҳо</span>
          <div className="flex items-center gap-sm">
            <button
              type="button"
              aria-label="Як ҷой кам"
              disabled={seats === 1}
              onClick={() => setSeats(seats - 1)}
              className={round}
            >
              <Minus size={18} />
            </button>
            <output aria-live="polite" className="w-10 text-center text-headline-md tabular-nums">
              {seats}
            </output>
            <button
              type="button"
              aria-label="Як ҷой зиёд"
              disabled={seats === maxSeats}
              onClick={() => setSeats(seats + 1)}
              className={round}
            >
              <Plus size={18} />
            </button>
          </div>
        </div>
        <TestCards value={testCard} choose={setTestCard} />
        <p className="text-body-md text-text-secondary">
          Агар то {dayOf(deadline!)}, {timeOf(deadline!)} одам ҷамъ нашавад, пул бармегардад.
          Ҷойҳоро дар зал система интихоб мекунад.
        </p>
        {error && (
          <p role="alert" className="text-label-lg text-brand-red">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={white}>
          Пардохти {(seats * pricePerSeat!).toLocaleString("ru")} сомонӣ
        </button>
      </form>
    </Dialog>
  );
}
