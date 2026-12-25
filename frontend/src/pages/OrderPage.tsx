import { Plus, X } from "lucide-react";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { get, send, type Loyalty, type Showtime } from "../api";
import BackHeader from "../components/BackHeader";
import Confirm from "../components/Confirm";
import MiniHall from "../components/MiniHall";
import Problem from "../components/Problem";
import Steps from "../components/Steps";
import { useLoad } from "../load";
import { refusalOf, type Refusal } from "../refusal";
import { closedText, useSeats } from "../seats";
import { dark, field, white } from "../styles";
import { dateOfMoment, timeOf } from "../time";
import { useUser } from "../user";

type Promo = { code: string; discountPercent: number };

const pill =
  "inline-flex h-11 items-center gap-sm rounded-full border px-lg text-label-lg tabular-nums";
const off = "border-border-strong bg-surface-elevated hover:border-text-secondary";
const on = "border-turquoise text-turquoise";
const money = (cents: number) => `${(cents / 100).toLocaleString("ru")} сомонӣ`;

function Line({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-md">
      <dt className="text-text-secondary">{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}

type Props = { showtime: Showtime; back: string; refuse: (refusal: Refusal) => void };

function Order({ showtime, back, refuse }: Props) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { plan, error, retry, seats, total, warning } = useSeats(showtime.id);
  const loyalty = useLoad(() => get<Loyalty>("loyalty/me"), []);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState<Promo | null>(null);
  const [promoError, setPromoError] = useState("");
  const [bonus, setBonus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  function count(percent = 0) {
    const price = Math.round(total * 100);
    const discount = Math.round((price * percent) / 100);
    const limit = Math.min(
      Math.floor((price - discount) / 2),
      Math.round((loyalty.data?.balance ?? 0) * 100),
    );
    const used = Math.min(Math.round(Number(bonus) * 100), limit);
    return { price, discount, limit, used, final: price - discount - used };
  }
  const bill = count(promo?.discountPercent);
  const shown = Number(bonus) * 100 > bill.limit ? String(bill.limit / 100) : bonus;

  const rows = [...new Set(seats.map(({ row }) => row))];
  const split =
    rows.length > 6
      ? "lg:grid-flow-col lg:grid-rows-4"
      : rows.length > 4
        ? "lg:grid-flow-col lg:grid-rows-3"
        : "";
  const prices = [...new Set(seats.map(({ price }) => price))];
  const tickets =
    prices.length === 1
      ? `аз ${prices[0].toLocaleString("ru")}`
      : prices
          .map((price) => {
            const same = seats.filter((seat) => seat.price === price).length;
            return `${same} × ${price.toLocaleString("ru")}`;
          })
          .join(", ");

  function togglePromo() {
    setOpen(!open && !promo);
    setCode("");
    setPromo(null);
    setPromoError("");
  }

  async function check() {
    setPromoError("");
    try {
      const found = await get<Promo>(`promocodes/check?code=${encodeURIComponent(code.trim())}`);
      setPromo(found);
      setOpen(false);
      return found;
    } catch (reason) {
      setPromoError((reason as Error).message);
      input.current?.focus();
    }
  }

  async function checkPromo(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    await check();
    setBusy(false);
  }

  async function book() {
    setBusy(true);
    setFailure("");
    const applied = promo ?? (code.trim() ? await check() : null);
    if (applied !== undefined)
      try {
        const { id } = await send<{ id: number }>("POST", "bookings", {
          showtimeId: showtime.id,
          seatIds: seats.map(({ seatId }) => seatId),
          roomId: Number(params.get("room")) || null,
          promoCode: applied?.code,
          bonusAmount: count(applied?.discountPercent).used / 100,
        });
        return navigate(`/bookings/${id}/payment`, { replace: true });
      } catch (reason) {
        const { message } = reason as Error;
        const refusal = await refusalOf(message, showtime.id, back).catch(() => undefined);
        if (refusal) refuse(refusal);
        else setFailure(message);
        retry();
      }
    setBusy(false);
  }

  if (!plan)
    return error ? (
      <Problem text={error} retry={retry} />
    ) : (
      <div
        role="status"
        aria-label="Бор мешавад"
        className="h-[480px] animate-pulse rounded-lg bg-panel"
      />
    );

  const alert = failure || warning;
  if (!seats.length)
    return (
      <div className="flex flex-col items-start gap-lg">
        <p role="alert" className="text-title-lg">
          {alert || "Ҷой интихоб нашудааст"}
        </p>
        <Link to={back} className={white}>
          Интихоби ҷой
        </Link>
      </div>
    );

  return (
    <div className="flex flex-1 flex-col gap-xl lg:grid lg:flex-none lg:grid-cols-[minmax(0,1fr)_404px] lg:gap-4xl">
      <MiniHall showtime={showtime} plan={plan} chosen={seats} />

      <div className="contents lg:flex lg:flex-col lg:justify-between lg:gap-2xl">
        <div className="flex flex-col gap-lg pb-lg lg:gap-xl lg:pb-0">
          <div className="flex flex-col gap-xs lg:gap-sm">
            <h1 className="text-headline-md lg:text-display-lg">{showtime.movieTitle}</h1>
            <p className="text-body-md text-text-secondary tabular-nums lg:text-body-lg">
              {dateOfMoment(showtime.startsAt)}, {timeOf(showtime.startsAt)}
              <br />
              {showtime.cinemaName}, {showtime.hallName}
            </p>
          </div>
          <div className="flex flex-col gap-md tabular-nums">
            <ul className={`grid justify-start gap-x-2xl gap-y-sm ${split}`}>
              {rows.map((row) => (
                <li key={row} className="flex gap-md text-body-lg leading-7">
                  <span className="shrink-0">Қатор {row}</span>
                  <span className="sr-only">, ҷой</span>
                  <span className="flex flex-wrap gap-xs">
                    {seats
                      .filter((seat) => seat.row === row)
                      .map(({ seatId, number }) => (
                        <span
                          key={seatId}
                          className="flex h-7 min-w-7 items-center justify-center rounded-sm bg-amber px-xs text-label-lg font-bold text-on-amber"
                        >
                          {number}
                        </span>
                      ))}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-body-md text-text-secondary lg:text-body-lg">
              {seats.length} билет, {tickets} сомонӣ
            </p>
          </div>

          <div className="flex flex-wrap gap-sm">
            <button
              type="button"
              aria-expanded={open}
              onClick={togglePromo}
              className={`${pill} ${promo ? on : off}`}
            >
              {!promo && <Plus size={16} aria-hidden />}
              Промокод{promo && ` −${promo.discountPercent}%`}
              {promo && <X size={16} role="img" aria-label="бекор кардан" />}
            </button>
            {bill.limit > 0 && (
              <button
                type="button"
                aria-expanded={bonus !== null}
                onClick={() => setBonus(bonus === null ? String(bill.limit / 100) : null)}
                className={`${pill} ${bonus === null ? off : on}`}
              >
                {bonus === null && <Plus size={16} aria-hidden />}
                Бонус{bonus === null && `, ${money(bill.limit)}`}
                {bonus !== null && <X size={16} role="img" aria-label="бекор кардан" />}
              </button>
            )}
            {loyalty.error && (
              <button type="button" onClick={loyalty.retry} className={`${pill} ${off}`}>
                Бонус: аз нав кӯшиш кардан
              </button>
            )}
          </div>

          {open && (
            <form onSubmit={checkPromo} className="flex flex-col gap-sm">
              <div className="flex gap-sm">
                <input
                  ref={input}
                  autoFocus
                  aria-label="Промокод"
                  placeholder="Промокод"
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value);
                    setPromoError("");
                  }}
                  maxLength={50}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  aria-invalid={!!promoError}
                  aria-describedby="promo-error"
                  className={`${field} min-w-0`}
                />
                <button disabled={busy || !code.trim()} className={`${dark} shrink-0`}>
                  Санҷидан
                </button>
              </div>
              <p
                id="promo-error"
                role="alert"
                className="text-label-lg text-brand-red empty:hidden"
              >
                {promoError}
              </p>
            </form>
          )}

          {bonus !== null && bill.limit > 0 && (
            <label className="flex flex-col gap-sm text-label-lg">
              Маблағи бонус
              <input
                inputMode="decimal"
                autoComplete="off"
                value={shown ?? ""}
                onChange={(event) => {
                  const text = event.target.value.replace(",", ".");
                  if (/^\d*\.?\d{0,2}$/.test(text) && text !== ".") setBonus(text);
                }}
                className={`${field} tabular-nums`}
              />
              <span className="text-label-sm text-text-secondary tabular-nums">
                То 50%-и нарх, ҳоло то {money(bill.limit)}
              </span>
            </label>
          )}
        </div>

        <section
          aria-label="Ҳисоб"
          className="sticky bottom-0 z-10 -mx-lg mt-auto flex flex-col gap-md border-t border-border bg-background p-lg tabular-nums lg:static lg:m-0 lg:gap-lg lg:border-0 lg:p-0"
        >
          {bill.price > bill.final && (
            <dl className="flex flex-col gap-sm text-body-md lg:text-body-lg">
              <Line name="Нархи ҷойҳо">{money(bill.price)}</Line>
              {bill.discount > 0 && (
                <Line name={`Промокод ${promo?.code}`}>
                  <span className="text-turquoise">−{money(bill.discount)}</span>
                </Line>
              )}
              {bill.used > 0 && (
                <Line name="Бонус">
                  <span className="text-turquoise">−{money(bill.used)}</span>
                </Line>
              )}
            </dl>
          )}
          <p className="flex items-center justify-between gap-md">
            <span className="text-body-lg text-text-secondary">Ҳамагӣ</span>
            <span className="text-display-lg-mobile lg:text-display-lg">{money(bill.final)}</span>
          </p>
          {alert && (
            <p role="alert" className="text-label-lg text-brand-red">
              {alert}
            </p>
          )}
          <button type="button" disabled={busy} onClick={book} className={`${white} lg:h-15`}>
            Банд кардани ҷойҳо
          </button>
        </section>
      </div>
    </div>
  );
}

export default function OrderPage() {
  const { id } = useParams();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [refusal, setRefusal] = useState<Refusal>();
  const user = useUser();
  const { data, error } = useLoad(() => get<Showtime>(`showtimes/${id}`), [id]);
  const showtime = String(data?.id) === id ? data : null;
  const back = `/showtimes/${id}${search}`;

  if (user === null) return <Navigate to="/login" state={{ from: pathname + search }} replace />;
  if (error || (showtime && closedText(showtime))) return <Navigate to={back} replace />;
  return (
    <>
      <Steps current={2} seats={back} />
      <BackHeader title="Фармоиш" to={back} />
      <main className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col px-lg pt-lg lg:px-2xl lg:py-2xl">
        {user && showtime && (
          <Order key={showtime.id} showtime={showtime} back={back} refuse={setRefusal} />
        )}
      </main>
      {refusal && (
        <Confirm
          {...refusal}
          run={() => refusal.to && navigate(refusal.to)}
          close={() => setRefusal(undefined)}
        />
      )}
    </>
  );
}
