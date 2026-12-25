import { useState, type FormEvent } from "react";
import { get, send, serverNow, type HallInfo, type Screening } from "../api";
import { useLoad } from "../load";
import { field, white } from "../styles";
import { dayOf, localOf, timeOf } from "../time";
import Dialog from "./Dialog";
import Problem from "./Problem";
import Row from "./Row";
import { halls } from "./Showtimes";
import { money } from "./TicketPaper";

type Props = { screening: Screening; reload: () => void; close: () => void };

function firstDeadline(startsAt: string) {
  const start = Date.parse(startsAt);
  const hours = [24, 2].find((hour) => start - hour * 3_600_000 > serverNow());
  return hours ? localOf(new Date(start - hours * 3_600_000).toISOString()) : "";
}

function Fields({ screening, rooms, reload, close }: Props & { rooms: HallInfo[] }) {
  const [hallId, setHallId] = useState(String(rooms[0]?.id ?? ""));
  const [price, setPrice] = useState("");
  const [seats, setSeats] = useState("");
  const [deadline, setDeadline] = useState(() => firstDeadline(screening.startsAt));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const room = rooms.find(({ id }) => String(id) === hallId);
  const pricePerSeat = Number(price.replace(",", ".")) || 0;

  async function approve(event: FormEvent) {
    event.preventDefault();
    if (!deadline) return setError("Мӯҳлатро нависед");
    setBusy(true);
    setError("");
    try {
      await send<Screening>("PATCH", `screenings/${screening.id}/approve`, {
        hallId: Number(hallId),
        pricePerSeat,
        minSeats: Number(seats),
        deadline: `${deadline}:00+05:00`,
      });
      close();
      reload();
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={approve} noValidate className="flex flex-col gap-lg">
      <Row id="hall" label="Зал">
        <select
          id="hall"
          value={hallId}
          onChange={(event) => setHallId(event.target.value)}
          className={field}
        >
          {rooms.map(({ id, name, type, rowsCount, seatsPerRow }) => (
            <option key={id} value={id}>
              {name}, {halls[type]}, {rowsCount * seatsPerRow} ҷой
            </option>
          ))}
        </select>
      </Row>
      <div className="grid grid-cols-2 items-end gap-lg">
        <Row id="price" label="Нархи ҷой, сомонӣ">
          <input
            id="price"
            inputMode="decimal"
            autoComplete="off"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className={field}
          />
        </Row>
        <Row id="seats" label="Ҳадди ақал ҷой">
          <input
            id="seats"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            value={seats}
            onChange={(event) => setSeats(event.target.value.replace(/\D/g, ""))}
            className={field}
          />
        </Row>
      </div>
      <p aria-live="polite" className="-mt-xs text-body-md text-text-secondary tabular-nums">
        {pricePerSeat && Number(seats)
          ? `Сеанс кушода мешавад, агар ${money(pricePerSeat * Number(seats))} ҷамъ шавад`
          : room && `Дар зал то ${room.rowsCount * room.seatsPerRow} ҷой ҳаст`}
      </p>
      <Row id="deadline" label="Ҷамъоварӣ то">
        <input
          id="deadline"
          type="datetime-local"
          value={deadline}
          onChange={(event) => setDeadline(event.target.value)}
          className={field}
        />
      </Row>
      <p className="-mt-xs text-body-md text-text-secondary">
        Агар то ин вақт ҷойҳо пур нашаванд, пул ба ҳама бармегардад
      </p>
      {error && (
        <p role="alert" className="text-label-lg text-brand-red">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className={white}>
        Сар кардани ҷамъоварӣ
      </button>
    </form>
  );
}

export default function ApproveScreening(props: Props) {
  const { screening, close } = props;
  const { cinemaId, movieTitle, startsAt } = screening;
  const { data, error, retry } = useLoad(
    () => get<HallInfo[]>(`halls/cinema/${cinemaId}`),
    [cinemaId],
  );
  return (
    <Dialog title="Қабули пешниҳод" close={close}>
      <div>
        <p className="text-title-lg wrap-anywhere">{movieTitle}</p>
        <p className="text-body-md text-text-secondary tabular-nums">
          {dayOf(startsAt)}, {timeOf(startsAt)}
        </p>
      </div>
      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        <div
          role="status"
          aria-label="Бор мешавад"
          className="h-[360px] animate-pulse rounded-md bg-surface-elevated"
        />
      ) : (
        <Fields {...props} rooms={data.filter(({ isActive }) => isActive)} />
      )}
    </Dialog>
  );
}
