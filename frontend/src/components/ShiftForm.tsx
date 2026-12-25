import { useState, type FormEvent } from "react";
import { send, serverNow, type Shift } from "../api";
import type { Employee } from "../people";
import { dark, field, white } from "../styles";
import { addDays, dateOf, hoursOf, isoOf, timeOf } from "../time";
import Confirm from "./Confirm";
import Dialog from "./Dialog";
import Row from "./Row";

export type Draft = { shift?: Shift; employeeId?: number; day: string };
type Props = Draft & { employees: Employee[]; saved: (day: string) => void; close: () => void };

function lengthOf(startsAt: string, endsAt: string) {
  const minutes = (Date.parse(endsAt) - Date.parse(startsAt)) / 60_000;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} соат${rest ? ` ${rest} дақиқа` : ""}`;
}

export default function ShiftForm({ shift, employees, saved, close, ...draft }: Props) {
  const [employeeId, setEmployeeId] = useState(String(draft.employeeId ?? ""));
  const [day, setDay] = useState(draft.day);
  const [start, setStart] = useState(shift ? timeOf(shift.startsAt) : "");
  const [end, setEnd] = useState(shift ? timeOf(shift.endsAt) : "");
  const [comment, setComment] = useState(shift?.comment ?? "");
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const started = !!shift && Date.parse(shift.startsAt) <= serverNow();
  const ready = day && start && end;
  const lastDay = ready && end <= start ? addDays(day, 1) : day;
  const startsAt = `${day}T${start}:00+05:00`;
  const endsAt = `${lastDay}T${end}:00+05:00`;

  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await work();
      saved(day);
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!shift && !employeeId) return setError("Кормандро интихоб кунед");
    if (!ready) return setError("Сана, оғоз ва анҷомро нависед");
    const body = { startsAt, endsAt, comment: comment.trim() || null };
    run(() =>
      shift
        ? send("PUT", `shifts/${shift.id}`, body)
        : send("POST", "shifts", { ...body, employeeId: Number(employeeId) }),
    );
  }

  if (started)
    return (
      <Dialog title="Смена" close={close}>
        <div>
          <p className="text-title-md wrap-anywhere">{shift.employeeName}</p>
          <p className="text-body-md text-text-secondary">{dateOf(day)}</p>
        </div>
        <p className="text-[32px] leading-tight font-bold tabular-nums">{hoursOf(shift)}</p>
        {shift.comment && <p className="text-body-lg wrap-anywhere">{shift.comment}</p>}
        <p className="text-body-md text-text-secondary">
          Смена аллакай сар шудааст, онро иваз ё нест кардан намешавад
        </p>
      </Dialog>
    );

  return (
    <Dialog title={shift ? "Таҳрири смена" : "Сменаи нав"} close={close}>
      <form onSubmit={save} noValidate className="flex flex-col gap-lg">
        {shift ? (
          <p className="text-title-md wrap-anywhere">{shift.employeeName}</p>
        ) : (
          <Row id="employee" label="Корманд">
            <select
              id="employee"
              value={employeeId}
              onChange={(event) => setEmployeeId(event.target.value)}
              className={field}
            >
              <option value="">Кормандро интихоб кунед</option>
              {employees.map(({ id, fullName, position }) => (
                <option key={id} value={id}>
                  {fullName}, {position}
                </option>
              ))}
            </select>
          </Row>
        )}
        <Row id="day" label="Сана">
          <input
            id="day"
            type="date"
            value={day}
            onChange={(event) => setDay(event.target.value)}
            className={field}
          />
        </Row>
        <div className="grid grid-cols-2 gap-lg">
          <Row id="start" label="Оғоз">
            <input
              id="start"
              type="time"
              value={start}
              onChange={(event) => setStart(event.target.value)}
              className={field}
            />
          </Row>
          <Row id="end" label="Анҷом">
            <input
              id="end"
              type="time"
              value={end}
              onChange={(event) => setEnd(event.target.value)}
              className={field}
            />
          </Row>
        </div>
        <p aria-live="polite" className="-mt-xs text-body-md text-text-secondary tabular-nums">
          {!ready
            ? "Смена аз 16 соат зиёд намешавад"
            : `${lengthOf(startsAt, endsAt)}${lastDay === day ? "" : `, анҷом ${dateOf(lastDay)}`}`}
        </p>
        <Row id="comment" label="Эзоҳ">
          <textarea
            id="comment"
            value={comment}
            maxLength={500}
            rows={2}
            onChange={(event) => setComment(event.target.value)}
            className={`${field} h-auto resize-y py-md`}
          />
        </Row>
        {error && (
          <p role="alert" className="text-label-lg text-brand-red">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-md">
          <button type="submit" disabled={busy} className={`${white} grow`}>
            Нигоҳ доштан
          </button>
          {shift && (
            <button type="button" disabled={busy} onClick={() => setAsking(true)} className={dark}>
              Нест кардан
            </button>
          )}
        </div>
      </form>
      {asking && (
        <Confirm
          text="Сменаро нест мекунед?"
          note={`${shift!.employeeName}, ${dateOf(isoOf(shift!.startsAt))}, ${hoursOf(shift!)}`}
          yes="Нест кардан"
          run={() => run(() => send("DELETE", `shifts/${shift!.id}`))}
          close={() => setAsking(false)}
        />
      )}
    </Dialog>
  );
}
