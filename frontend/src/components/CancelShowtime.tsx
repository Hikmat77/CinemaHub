import { useState, type FormEvent } from "react";
import { send, type Showtime } from "../api";
import { dark, field, red } from "../styles";
import { dateOfMoment, timeOf } from "../time";
import Dialog from "./Dialog";
import Row from "./Row";

type Props = { showtime: Showtime; done: () => void; close: () => void };

export default function CancelShowtime({ showtime, done, close }: Props) {
  const { id, movieTitle, hallName, startsAt } = showtime;
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function cancel(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await send<Showtime>("PATCH", `showtimes/${id}/cancel`, { reason: reason.trim() });
      done();
    } catch (failure) {
      setError((failure as Error).message);
      setBusy(false);
    }
  }

  return (
    <Dialog title="Сеансро бекор мекунед?" close={close}>
      <form onSubmit={cancel} noValidate className="flex flex-col gap-lg">
        <div className="flex flex-col gap-xs">
          <p className="text-title-md wrap-anywhere">{movieTitle}</p>
          <p className="text-body-md text-text-secondary tabular-nums">
            {dateOfMoment(startsAt)}, {timeOf(startsAt)}, {hallName}
          </p>
        </div>
        <p className="text-body-lg">
          Ҳамаи билетҳо бекор мешаванд ва пул ба тамошобинон бармегардад. Сеансро дубора кушодан
          намешавад.
        </p>
        <Row id="reason" label="Сабаб (тамошобинон онро мебинанд)">
          <textarea
            id="reason"
            value={reason}
            maxLength={200}
            rows={3}
            onChange={(event) => setReason(event.target.value)}
            className={`${field} h-auto resize-y py-md`}
          />
        </Row>
        {error && (
          <p role="alert" className="text-label-lg text-brand-red">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-md">
          <button type="submit" disabled={busy} className={red}>
            Бекор кардани сеанс
          </button>
          <button type="button" onClick={close} className={dark}>
            Не
          </button>
        </div>
      </form>
    </Dialog>
  );
}
