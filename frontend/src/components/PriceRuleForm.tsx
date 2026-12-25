import { useState, type FormEvent } from "react";
import { send, type Cinema, type PriceRule } from "../api";
import { isSuper } from "../people";
import { choice, dark, field, white } from "../styles";
import { shortDays } from "../time";
import { useUser } from "../user";
import Confirm from "./Confirm";
import Dialog from "./Dialog";
import Row from "./Row";
import { money } from "./TicketPaper";

export const dayKeys = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const daysOf = ({ days }: PriceRule) => days.split(", ");
export const seatNames = { Standard: "Ҷойҳои оддӣ", Vip: "Ҷойҳои VIP" };
const example = 40;

type Props = {
  rule: PriceRule | null;
  cinemas: Cinema[];
  reload: () => void;
  close: () => void;
};

export default function PriceRuleForm({ rule, cinemas, reload, close }: Props) {
  const me = useUser()!;
  const [name, setName] = useState(rule?.name ?? "");
  const [cinemaId, setCinemaId] = useState(
    String((rule ? rule.cinemaId : isSuper(me) ? null : me.cinemaId) ?? ""),
  );
  const [days, setDays] = useState(rule ? daysOf(rule) : dayKeys);
  const [from, setFrom] = useState(rule?.fromTime?.slice(0, 5) ?? "");
  const [to, setTo] = useState(rule?.toTime?.slice(0, 5) ?? "");
  const [seatType, setSeatType] = useState<string>(rule?.seatType ?? "");
  const [sign, setSign] = useState(rule && rule.percent < 0 ? -1 : 1);
  const [amount, setAmount] = useState(rule ? String(Math.abs(rule.percent)) : "");
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const percent = sign * Number(amount);

  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await work();
      close();
      reload();
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  function save(isActive: boolean) {
    const body = {
      name: name.trim(),
      cinemaId: cinemaId ? Number(cinemaId) : null,
      days: dayKeys.filter((day) => days.includes(day)).join(", ") || "None",
      fromTime: from ? `${from}:00` : null,
      toTime: to ? `${to}:00` : null,
      seatType: seatType || null,
      percent,
      isActive,
    };
    run(() =>
      rule ? send("PUT", `pricerules/${rule.id}`, body) : send("POST", "pricerules", body),
    );
  }

  const times = [
    { id: "from", label: "Аз соати", value: from, set: setFrom },
    { id: "to", label: "То соати", value: to, set: setTo },
  ];

  return (
    <Dialog title={rule ? "Таҳрири қоида" : "Қоидаи нав"} close={close}>
      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          save(rule?.isActive ?? true);
        }}
        noValidate
        className="flex flex-col gap-lg"
      >
        <Row id="name" label="Ном">
          <input
            id="name"
            autoComplete="off"
            maxLength={150}
            placeholder="Бегоҳи истироҳат"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={field}
          />
        </Row>
        <div className="flex flex-col gap-sm">
          <div className="grid grid-cols-[1fr_1fr_96px] gap-sm">
            {[[1, "Гаронтар"] as const, [-1, "Арзонтар"] as const].map(([value, text]) => (
              <label key={value} className={choice}>
                <input
                  type="radio"
                  name="sign"
                  checked={sign === value}
                  onChange={() => setSign(value)}
                  className="sr-only"
                />
                {text}
              </label>
            ))}
            <input
              aria-label="Фоиз"
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              placeholder="%"
              value={amount}
              onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))}
              className={`${field} text-center`}
            />
          </div>
          <p aria-live="polite" className="text-body-md text-text-secondary tabular-nums">
            {percent
              ? `Билети ${money(example)} → ${money(Math.max(example * (1 + percent / 100), example / 2))}`
              : "Аз −50 то +200 фоиз"}
          </p>
        </div>
        <fieldset className="flex flex-col gap-sm">
          <legend className="mb-sm text-label-lg">Рӯзҳо</legend>
          <div className="grid grid-cols-7 gap-xs sm:gap-sm">
            {dayKeys.map((day, index) => (
              <label key={day} className={choice}>
                <input
                  type="checkbox"
                  checked={days.includes(day)}
                  onChange={({ target }) =>
                    setDays(target.checked ? [...days, day] : days.filter((one) => one !== day))
                  }
                  className="sr-only"
                />
                {shortDays[index]}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-lg">
          {times.map(({ id, label, value, set }) => (
            <Row key={id} id={id} label={label}>
              <input
                id={id}
                type="time"
                value={value}
                onChange={(event) => set(event.target.value)}
                className={field}
              />
            </Row>
          ))}
        </div>
        <p aria-live="polite" className="-mt-xs text-body-md text-text-secondary">
          {from && to && to < from
            ? "То рӯзи дигар давом мекунад"
            : "Соатҳои холӣ маънои тамоми рӯзро доранд"}
        </p>
        <div className={`grid gap-lg ${isSuper(me) ? "sm:grid-cols-2" : ""}`}>
          <Row id="seats" label="Ҷойҳо">
            <select
              id="seats"
              value={seatType}
              onChange={(event) => setSeatType(event.target.value)}
              className={field}
            >
              <option value="">Ҳамаи ҷойҳо</option>
              {Object.entries(seatNames).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </Row>
          {isSuper(me) && (
            <Row id="cinema" label="Кинотеатр">
              <select
                id="cinema"
                value={cinemaId}
                onChange={(event) => setCinemaId(event.target.value)}
                className={field}
              >
                <option value="">Ҳамаи кинотеатрҳо</option>
                {cinemas.map((cinema) => (
                  <option key={cinema.id} value={cinema.id}>
                    {cinema.name}
                  </option>
                ))}
              </select>
            </Row>
          )}
        </div>
        {error && (
          <p role="alert" className="text-label-lg text-brand-red">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-md *:grow">
          <button type="submit" disabled={busy} className={white}>
            Нигоҳ доштан
          </button>
          {rule && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => save(!rule.isActive)}
                className={dark}
              >
                {rule.isActive ? "Хомӯш кардан" : "Фаъол кардан"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setAsking(true)}
                className={dark}
              >
                Нест кардан
              </button>
            </>
          )}
        </div>
      </form>
      {asking && (
        <Confirm
          text={`Қоидаи «${rule!.name}»-ро нест мекунед?`}
          note="Билетҳои фурӯхташуда иваз намешаванд."
          yes="Нест кардан"
          run={() => run(() => send("DELETE", `pricerules/${rule!.id}`))}
          close={() => setAsking(false)}
        />
      )}
    </Dialog>
  );
}
