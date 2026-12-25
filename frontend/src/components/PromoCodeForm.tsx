import { useState, type FormEvent } from "react";
import { send, serverNow, type PromoCode } from "../api";
import { dark, field, white } from "../styles";
import { localOf } from "../time";
import Dialog from "./Dialog";
import Row from "./Row";

type Props = { promo: PromoCode | null; reload: () => void; close: () => void };

export default function PromoCodeForm({ promo, reload, close }: Props) {
  const [code, setCode] = useState(promo?.code ?? "");
  const [percent, setPercent] = useState(String(promo?.discountPercent ?? ""));
  const [uses, setUses] = useState(String(promo?.maxUses ?? ""));
  const [from, setFrom] = useState(() =>
    localOf(promo?.validFrom ?? new Date(serverNow()).toISOString()),
  );
  const [to, setTo] = useState(promo ? localOf(promo.validTo) : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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

  function save(event: FormEvent) {
    event.preventDefault();
    if (!from || !to) return setError("Мӯҳлатро нависед");
    const body = {
      code: code.trim(),
      discountPercent: Number(percent),
      maxUses: Number(uses),
      validFrom: `${from}:00+05:00`,
      validTo: `${to}:00+05:00`,
    };
    run(() =>
      promo ? send("PUT", `promocodes/${promo.id}`, body) : send("POST", "promocodes", body),
    );
  }

  const numbers = [
    { id: "percent", label: "Тахфиф, %", value: percent, set: setPercent, max: 3 },
    { id: "uses", label: "Чанд бор", value: uses, set: setUses, max: 9 },
  ];
  const moments = [
    { id: "from", label: "Аз", value: from, set: setFrom },
    { id: "to", label: "То", value: to, set: setTo },
  ];

  return (
    <Dialog title={promo ? "Таҳрири промокод" : "Промокоди нав"} close={close}>
      <form onSubmit={save} noValidate className="flex flex-col gap-lg">
        <Row id="code" label="Код">
          <input
            id="code"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={50}
            placeholder="CINE10"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            className={field}
          />
        </Row>
        <div className="grid grid-cols-2 gap-lg">
          {numbers.map(({ id, label, value, set, max }) => (
            <Row key={id} id={id} label={label}>
              <input
                id={id}
                inputMode="numeric"
                autoComplete="off"
                maxLength={max}
                value={value}
                onChange={(event) => set(event.target.value.replace(/\D/g, ""))}
                className={field}
              />
            </Row>
          ))}
        </div>
        <div className="grid gap-lg sm:grid-cols-2">
          {moments.map(({ id, label, value, set }) => (
            <Row key={id} id={id} label={label}>
              <input
                id={id}
                type="datetime-local"
                value={value}
                onChange={(event) => set(event.target.value)}
                className={field}
              />
            </Row>
          ))}
        </div>
        <p className="-mt-xs text-body-md text-text-secondary">
          {promo
            ? `Аллакай ${promo.usedCount} бор истифода шуд`
            : "Ҳар тамошобин кодро як бор истифода мебарад"}
        </p>
        {error && (
          <p role="alert" className="text-label-lg text-brand-red">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-md *:grow">
          <button type="submit" disabled={busy} className={white}>
            Нигоҳ доштан
          </button>
          {promo && (
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                run(() =>
                  send("PATCH", `promocodes/${promo.id}/active`, { isActive: !promo.isActive }),
                )
              }
              className={dark}
            >
              {promo.isActive ? "Хомӯш кардан" : "Фаъол кардан"}
            </button>
          )}
        </div>
      </form>
    </Dialog>
  );
}
