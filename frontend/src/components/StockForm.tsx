import { useEffect, useRef, useState, type FormEvent } from "react";
import { send, type Product } from "../api";
import { choice, field, white } from "../styles";
import Dialog from "./Dialog";
import Row from "./Row";

type Props = { product: Product; reload: () => void; close: () => void };

export default function StockForm({ product, reload, close }: Props) {
  const { id, name, stock } = product;
  const [sign, setSign] = useState(1);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current!.focus(), []);

  const next = stock + sign * Number(amount);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!Number(amount)) return setError("Миқдорро нависед");
    setBusy(true);
    setError("");
    try {
      await send<Product>("PATCH", `products/${id}/stock`, { change: sign * Number(amount) });
      close();
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
    reload();
  }

  return (
    <Dialog title="Анбор" close={close}>
      <form onSubmit={save} noValidate className="flex flex-col gap-lg">
        <div>
          <p className="text-title-md wrap-anywhere">{name}</p>
          <p
            aria-live="polite"
            className="text-[40px] leading-tight font-bold wrap-anywhere tabular-nums"
          >
            {stock}
            {Number(amount) > 0 && next >= 0 && ` → ${next}`}
          </p>
        </div>
        <fieldset className="grid grid-cols-2 gap-sm">
          <legend className="sr-only">Тағйирот</legend>
          {[[1, "Илова"] as const, [-1, "Кам кардан"] as const].map(([value, text]) => (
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
        </fieldset>
        <Row id="amount" label="Миқдор, дона">
          <input
            ref={input}
            id="amount"
            inputMode="numeric"
            autoComplete="off"
            maxLength={6}
            value={amount}
            onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))}
            className={field}
          />
        </Row>
        {error && (
          <p role="alert" className="text-label-lg text-brand-red">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={white}>
          Нигоҳ доштан
        </button>
      </form>
    </Dialog>
  );
}
