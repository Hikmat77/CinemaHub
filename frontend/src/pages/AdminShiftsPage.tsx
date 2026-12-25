import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { getAll, serverNow, type Cinema, type Shift } from "../api";
import AdminCinema, { waiting } from "../components/AdminCinema";
import Problem from "../components/Problem";
import ShiftForm, { type Draft } from "../components/ShiftForm";
import { useLoad } from "../load";
import type { Employee } from "../people";
import { arrow, dark, white } from "../styles";
import { addDays, dateOf, dayParts, hoursOf, isoOf, shortDays, timeOf } from "../time";

const order = ["Admin", "Manager", "Cashier", "Controller", "BarEmployee"];
const rank = ({ roles }: Employee) => order.indexOf(roles[0]);

const mondayOf = (date: string) => addDays(date, -((new Date(date).getUTCDay() + 6) % 7));

function weekName(days: string[]) {
  const first = dayParts(dateOf(days[0]));
  const last = dayParts(dateOf(days[6]));
  return `${first.number}${first.month === last.month ? "" : ` ${first.month}`} – ${last.number} ${last.month}`;
}

function toneOf({ startsAt, endsAt }: Shift, now: number) {
  if (Date.parse(endsAt) <= now) return "text-text-secondary";
  return Date.parse(startsAt) <= now ? "text-turquoise" : "";
}
const isNow = ({ startsAt, endsAt }: Shift, now: number) =>
  Date.parse(startsAt) <= now && now < Date.parse(endsAt);

function Week({ cinema, date }: { cinema: Cinema; date: string }) {
  const [params, setParams] = useSearchParams();
  const [draft, setDraft] = useState<Draft | null>(null);
  const monday = mondayOf(date);
  const days = shortDays.map((_, index) => addDays(monday, index));
  const { data, error, loading, retry } = useLoad(async () => {
    const [employees, shifts] = await Promise.all([
      getAll<Employee>(`employees?cinemaId=${cinema.id}`),
      getAll<Shift>(`shifts?from=${monday}&to=${addDays(monday, 6)}`),
    ]);
    return {
      employees: employees.sort((a, b) => rank(a) - rank(b)),
      shifts: shifts.filter(({ cinemaId }) => cinemaId === cinema.id),
    };
  }, [cinema.id, monday]);

  const now = serverNow();
  const today = isoOf(new Date(now).toISOString());
  const { weekday, number, month } = dayParts(dateOf(date));

  function go(next: string) {
    const search = new URLSearchParams(params);
    search.set("date", next);
    setParams(search, { replace: true });
  }

  const open = (shift: Shift) => setDraft({ shift, day: isoOf(shift.startsAt) });
  const active = data?.employees.filter(({ isActive }) => isActive) ?? [];
  const shown =
    data?.employees.filter(
      ({ id, isActive }) => isActive || data.shifts.some(({ employeeId }) => employeeId === id),
    ) ?? [];
  const onDay = (day: string) =>
    data?.shifts.filter(({ startsAt }) => isoOf(startsAt) === day) ?? [];

  return (
    <>
      <div className="flex flex-col gap-lg sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-md">
          <button
            type="button"
            aria-label="Ҳафтаи пештара"
            onClick={() => go(addDays(date, -7))}
            className={arrow}
          >
            <ChevronLeft size={20} />
          </button>
          <h2 aria-live="polite" className="grow text-center text-title-lg whitespace-nowrap">
            {weekName(days)}
          </h2>
          <button
            type="button"
            aria-label="Ҳафтаи оянда"
            onClick={() => go(addDays(date, 7))}
            className={arrow}
          >
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="flex gap-md *:grow">
          {!days.includes(today) && (
            <button type="button" onClick={() => go(today)} className={dark}>
              Имрӯз
            </button>
          )}
          {active.length > 0 && (
            <button
              type="button"
              onClick={() => setDraft({ day: date < today ? today : date })}
              className={white}
            >
              Сменаи нав
            </button>
          )}
        </div>
      </div>

      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        waiting
      ) : !shown.length ? (
        <p role="status" className="text-body-lg text-text-secondary">
          Дар ин кинотеатр корманд нест
        </p>
      ) : (
        <div aria-busy={loading} className={loading ? "opacity-50" : ""}>
          <table className="w-full table-fixed text-left tabular-nums max-md:hidden">
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="w-[22%]">
                  <span className="sr-only">Корманд</span>
                </th>
                {days.map((day, index) => (
                  <th
                    key={day}
                    scope="col"
                    aria-current={day === today ? "date" : undefined}
                    className="px-sm pt-sm pb-md text-label-lg font-medium text-text-secondary aria-[current]:rounded-t-md aria-[current]:bg-panel aria-[current]:text-primary"
                  >
                    {shortDays[index]}
                    <span className="block text-title-lg">{Number(day.slice(8))}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {shown.map(({ id, fullName, position, isActive }) => (
                <tr key={id}>
                  <th scope="row" className="py-md pr-md align-top font-normal">
                    <span className="block text-title-md wrap-anywhere">{fullName}</span>
                    <span className="block text-body-md wrap-anywhere text-text-secondary">
                      {position}
                    </span>
                  </th>
                  {days.map((day) => {
                    const shifts = onDay(day).filter(({ employeeId }) => employeeId === id);
                    return (
                      <td
                        key={day}
                        className={`h-20 p-0 align-top ${day === today ? "bg-panel" : ""}`}
                      >
                        {shifts.map((shift) => (
                          <button
                            key={shift.id}
                            type="button"
                            onClick={() => open(shift)}
                            className={`block w-full rounded-sm px-sm py-md text-left text-title-md hover:bg-surface-elevated ${toneOf(shift, now)}`}
                          >
                            <span className="sr-only">
                              {fullName}, {dateOf(day)}
                              {isNow(shift, now) ? ", ҳозир дар кор" : ""}:{" "}
                            </span>
                            {timeOf(shift.startsAt)}
                            <span className="sr-only"> – </span>
                            <span className="block">{timeOf(shift.endsAt)}</span>
                            {shift.comment && (
                              <span className="block truncate text-label-sm font-normal text-text-secondary">
                                {shift.comment}
                              </span>
                            )}
                          </button>
                        ))}
                        {!shifts.length && isActive && day >= today && (
                          <button
                            type="button"
                            aria-label={`Сменаи нав: ${fullName}, ${dateOf(day)}`}
                            onClick={() => setDraft({ employeeId: id, day })}
                            className="flex h-20 w-full items-center justify-center rounded-sm text-text-secondary opacity-0 hover:bg-surface-elevated hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
                          >
                            <Plus size={20} aria-hidden />
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex flex-col gap-xl tabular-nums md:hidden">
            <div className="grid grid-cols-7">
              {days.map((day, index) => (
                <button
                  key={day}
                  type="button"
                  aria-label={`${dateOf(day)}, сменаҳо: ${onDay(day).length}`}
                  aria-pressed={day === date}
                  onClick={() => go(day)}
                  className="flex flex-col items-center gap-xs rounded-md py-sm text-label-sm text-text-secondary aria-pressed:bg-primary aria-pressed:text-on-primary"
                >
                  {shortDays[index]}
                  <span
                    className={`text-title-lg ${day === date ? "" : day === today ? "text-brand-red" : "text-primary"}`}
                  >
                    {Number(day.slice(8))}
                  </span>
                  <span
                    className={`size-1.5 rounded-full ${onDay(day).length ? "bg-current" : ""}`}
                  />
                </button>
              ))}
            </div>
            <section className="flex flex-col gap-lg">
              <h3 className="text-body-lg text-text-secondary">
                {weekday}, {number} {month}
              </h3>
              {onDay(date).length ? (
                <ul className="flex flex-col gap-xl">
                  {onDay(date).map((shift) => (
                    <li key={shift.id}>
                      <button
                        type="button"
                        onClick={() => open(shift)}
                        className={`block w-full text-left ${toneOf(shift, now)}`}
                      >
                        <span className="block text-[32px] leading-tight font-bold whitespace-nowrap">
                          {hoursOf(shift)}
                        </span>
                        <span className="block text-title-md wrap-anywhere">
                          {shift.employeeName}
                          {isNow(shift, now) && ", ҳозир дар кор"}
                        </span>
                        <span className="block text-body-md wrap-anywhere text-text-secondary">
                          {shown.find(({ id }) => id === shift.employeeId)?.position}
                          {shift.comment && `. ${shift.comment}`}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p role="status" className="text-title-lg">
                  {!loading && "Дар ин рӯз смена нест"}
                </p>
              )}
            </section>
          </div>
        </div>
      )}

      {draft && (
        <ShiftForm
          {...draft}
          employees={active}
          saved={(day) => {
            setDraft(null);
            go(day);
            retry();
          }}
          close={() => setDraft(null)}
        />
      )}
    </>
  );
}

export default function AdminShiftsPage() {
  const [params] = useSearchParams();
  const given = params.get("date") ?? "";
  const date = Date.parse(given) ? given : isoOf(new Date(serverNow()).toISOString());

  return (
    <AdminCinema title="Сменаҳо">
      {(cinema) => <Week key={cinema.id} cinema={cinema} date={date} />}
    </AdminCinema>
  );
}
