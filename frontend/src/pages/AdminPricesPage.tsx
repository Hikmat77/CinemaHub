import { useState } from "react";
import { Link } from "react-router";
import { get, type Cinema, type PriceRule } from "../api";
import { waiting } from "../components/AdminCinema";
import PriceRuleForm, { dayKeys, daysOf, seatNames } from "../components/PriceRuleForm";
import Problem from "../components/Problem";
import { useLoad } from "../load";
import { isSuper } from "../people";
import { dark, white } from "../styles";
import { shortDays } from "../time";
import { isAdmin, useUser } from "../user";

const share = (time: string) =>
  ((Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))) / 1440) * 100;

function hoursText({ fromTime, toTime }: PriceRule) {
  if (!fromTime && !toTime) return "Тамоми рӯз";
  return `${fromTime?.slice(0, 5) ?? "00:00"} – ${toTime?.slice(0, 5) ?? "24:00"}`;
}

function Hours({ rule }: { rule: PriceRule }) {
  const from = share(rule.fromTime ?? "00:00");
  const to = rule.toTime ? share(rule.toTime) : 100;
  const parts =
    from < to
      ? [[from, to]]
      : [
          [0, to],
          [from, 100],
        ];
  return (
    <span aria-hidden className="relative block h-2 overflow-hidden rounded-full bg-border-strong">
      {parts.map(([start, end]) => (
        <span
          key={start}
          className="absolute inset-y-0 bg-current"
          style={{ left: `${start}%`, width: `${end - start}%` }}
        />
      ))}
    </span>
  );
}

function Rule({ rule, edit }: { rule: PriceRule; edit?: () => void }) {
  const { name, percent, seatType, isActive } = rule;
  const days = daysOf(rule);
  return (
    <li
      className={`group relative flex flex-col gap-md ${isActive ? "" : "text-text-secondary opacity-70"}`}
    >
      <div className="flex items-center gap-lg">
        <p className="w-28 shrink-0 text-[40px] leading-none font-bold tabular-nums">
          {percent > 0 ? "+" : "−"}
          {Math.abs(percent)}%
        </p>
        <div className="flex min-w-0 flex-col">
          <h3 className="text-title-lg wrap-anywhere">
            {edit ? (
              <button
                type="button"
                onClick={edit}
                className="text-left after:absolute after:inset-0 group-hover:underline"
              >
                <span className="sr-only">Таҳрир: </span>
                {name}
              </button>
            ) : (
              name
            )}
          </h3>
          <p className="text-body-md text-text-secondary">
            {seatType ? seatNames[seatType] : "Ҳамаи ҷойҳо"}
            {!isActive && ", хомӯш аст"}
          </p>
        </div>
      </div>
      <ul aria-label="Рӯзҳо" className="grid grid-cols-7 gap-xs text-center text-label-lg">
        {dayKeys.map((day, index) => {
          const on = days.includes(day);
          return (
            <li
              key={day}
              aria-hidden={!on}
              className={`rounded-sm py-sm ${!on ? "text-text-secondary opacity-50" : isActive ? "bg-primary text-on-primary" : "bg-surface-elevated"}`}
            >
              {shortDays[index]}
            </li>
          );
        })}
      </ul>
      <div
        className={`flex flex-col gap-sm ${!isActive ? "" : percent > 0 ? "text-amber" : "text-turquoise"}`}
      >
        <Hours rule={rule} />
        <p className="text-title-md text-primary tabular-nums">{hoursText(rule)}</p>
      </div>
    </li>
  );
}

export default function AdminPricesPage() {
  const me = useUser()!;
  const { data, error, retry } = useLoad(
    () => Promise.all([get<PriceRule[]>("pricerules"), get<Cinema[]>("cinemas")]),
    [me.cinemaId],
  );
  const [editing, setEditing] = useState<PriceRule | "new" | null>(null);

  const [rules, cinemas] = data ?? [[], []];
  const places = [{ id: null, name: "Ҳамаи кинотеатрҳо" }, ...cinemas];

  return (
    <main className="flex w-full max-w-[1200px] flex-col gap-xl px-lg py-xl lg:gap-2xl lg:px-3xl lg:py-2xl">
      <div className="flex flex-col gap-lg sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-display-lg-mobile lg:text-headline-lg">Нархҳо</h1>
        <div className="flex flex-wrap gap-md *:grow">
          {isAdmin(me) && (
            <Link to="/admin/prices/promocodes" className={dark}>
              Промокодҳо
            </Link>
          )}
          {data && (
            <button type="button" onClick={() => setEditing("new")} className={white}>
              Қоидаи нав
            </button>
          )}
        </div>
      </div>
      <p className="max-w-[640px] text-body-lg text-text-secondary">
        Қоидаҳо ба нархи асосии сеанс илова мешаванд. Якчанд қоида ҷамъ мешавад, вале билет аз нисфи
        нархи асосӣ арзон намешавад.
      </p>
      {error && <Problem text={error} retry={retry} />}
      {!data && !error && waiting}
      {data && !rules.length && (
        <p role="status" className="text-title-lg">
          Ҳоло қоида нест, билетҳо бо нархи асосӣ фурӯхта мешаванд
        </p>
      )}
      {places.map(({ id, name }) => {
        const own = rules.filter(({ cinemaId }) => cinemaId === id);
        return (
          own.length > 0 && (
            <section key={id} className="flex flex-col gap-xl">
              <h2 className="text-title-lg text-text-secondary">{name}</h2>
              <ul className="grid gap-x-4xl gap-y-3xl md:grid-cols-2">
                {own.map((rule) => (
                  <Rule
                    key={rule.id}
                    rule={rule}
                    edit={id || isSuper(me) ? () => setEditing(rule) : undefined}
                  />
                ))}
              </ul>
            </section>
          )
        );
      })}
      {editing && (
        <PriceRuleForm
          rule={editing === "new" ? null : editing}
          cinemas={cinemas}
          reload={retry}
          close={() => setEditing(null)}
        />
      )}
    </main>
  );
}
