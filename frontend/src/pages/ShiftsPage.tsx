import { useEffect } from "react";
import { Navigate } from "react-router";
import { getAll, serverNow, type Shift } from "../api";
import { waiting } from "../components/AdminCinema";
import Problem from "../components/Problem";
import { useLoad } from "../load";
import { dateOfMoment, dayParts, hoursOf, isoOf } from "../time";
import { useUser } from "../user";

const minute = 60_000;

function dayName(moment: string) {
  const { weekday, number, month } = dayParts(dateOfMoment(moment));
  return `${weekday}, ${number} ${month}`;
}

type Props = { role: string; home: string };

export default function ShiftsPage({ role, home }: Props) {
  const allowed = useUser()!.roles.includes(role);
  const { data, error, retry } = useLoad(async () => {
    const yesterday = new Date(serverNow() - 1440 * minute).toISOString();
    return allowed ? getAll<Shift>(`shifts?from=${isoOf(yesterday)}`) : [];
  }, [allowed]);

  useEffect(() => {
    const timer = setInterval(() => document.hidden || retry(), minute);
    return () => clearInterval(timer);
  });

  const now = serverNow();
  const [next, ...later] = (data ?? []).filter(({ endsAt }) => Date.parse(endsAt) > now);

  if (!allowed) return <Navigate to={home} replace />;
  return (
    <main className="flex w-full max-w-[720px] flex-col gap-xl px-lg py-xl lg:px-3xl lg:py-2xl">
      <h1 className="text-display-lg-mobile lg:text-headline-lg">Сменаҳои ман</h1>
      {error && <Problem text={error} retry={retry} />}
      {!data ? (
        !error && waiting
      ) : !next ? (
        <p role="status" className="text-body-lg text-text-secondary">
          Сменаи нав ҳоло нест
        </p>
      ) : (
        <div className="flex flex-col gap-2xl tabular-nums">
          <section>
            <h2 className="text-body-lg text-text-secondary">
              {Date.parse(next.startsAt) <= now
                ? "Сменаи ҳозира"
                : `Сменаи навбатӣ, ${dayName(next.startsAt).toLowerCase()}`}
            </h2>
            <p className="text-[40px] leading-tight font-bold whitespace-nowrap lg:text-[64px]">
              {hoursOf(next)}
            </p>
            {next.comment && (
              <p className="mt-sm text-body-lg wrap-anywhere text-text-secondary">{next.comment}</p>
            )}
          </section>
          {later.length > 0 && (
            <ul className="divide-y divide-border border-y border-border">
              {later.map((shift) => (
                <li key={shift.id} className="py-md">
                  <p className="flex flex-wrap items-baseline justify-between gap-x-lg">
                    <span className="text-body-lg text-text-secondary">
                      {dayName(shift.startsAt)}
                    </span>
                    <span className="text-title-lg">{hoursOf(shift)}</span>
                  </p>
                  {shift.comment && (
                    <p className="text-body-md wrap-anywhere text-text-secondary">
                      {shift.comment}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </main>
  );
}
