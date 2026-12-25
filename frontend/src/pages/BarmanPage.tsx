import { useEffect, useRef, useState, type FormEvent } from "react";
import { get, send, type Cinema, type FoodOrder, type Product } from "../api";
import AdminCinema, { waiting } from "../components/AdminCinema";
import BarDrawing, { OrderDrawings, type OrderProps } from "../components/BarDrawing";
import Confirm from "../components/Confirm";
import Dialog from "../components/Dialog";
import Problem from "../components/Problem";
import { money } from "../components/TicketPaper";
import { useLoad } from "../load";
import { chip, chosen, dark, other, white } from "../styles";
import { dayOf, timeOf } from "../time";

const firstGiven = 8;

type CardProps = OrderProps & { reload: () => void };

function When({ order }: { order: FoodOrder }) {
  const day = dayOf(order.createdAt);
  return (
    <span className="text-body-lg text-text-secondary tabular-nums">
      {day !== "Имрӯз" && `${day}, `}
      {timeOf(order.createdAt)}
    </span>
  );
}

function Walkin({ order }: { order: FoodOrder }) {
  if (!order.pickupCode) return null;
  return (
    <p className="text-body-lg">
      <span className="text-amber">Дар бар</span>{" "}
      <span className="text-title-md tracking-wider">{order.pickupCode}</span>
    </p>
  );
}

function useStatus(id: number, reload: () => void) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  async function change(status: FoodOrder["status"], pickupCode?: string) {
    setBusy(true);
    setFailure("");
    try {
      await send("PATCH", `foodorders/${id}/status`, { status, pickupCode });
    } catch (reason) {
      setFailure((reason as Error).message);
      setBusy(false);
    }
    reload();
  }

  return { busy, failure, setFailure, change };
}

function Cooking({ order, products, reload }: CardProps) {
  const { busy, failure, change } = useStatus(order.id, reload);
  const [asking, setAsking] = useState(false);

  return (
    <li className="flex flex-col gap-lg py-xl first:pt-0">
      <div>
        <div className="flex items-baseline justify-between gap-lg">
          <h3 className="text-headline-lg tabular-nums">№ {order.id}</h3>
          <When order={order} />
        </div>
        <Walkin order={order} />
      </div>
      <ul className="flex flex-col gap-md">
        {order.items.map(({ productId, name, quantity }) => {
          const product = products?.find(({ id }) => id === productId);
          return (
            <li key={productId} className="flex items-center gap-md">
              <span className="flex h-14 w-16 shrink-0 items-end">
                {product && <BarDrawing product={{ ...product, stock: 1 }} />}
              </span>
              <span className="min-w-14 shrink-0 text-headline-md tabular-nums">{quantity} ×</span>
              <span className="min-w-0 text-body-lg wrap-anywhere">{name}</span>
            </li>
          );
        })}
      </ul>
      {failure && (
        <p role="alert" className="text-label-lg text-brand-red">
          {failure}
        </p>
      )}
      <div className="grid grid-cols-2 gap-sm">
        <button
          type="button"
          disabled={busy}
          onClick={() => change("Ready")}
          className={`${white} max-sm:px-sm`}
        >
          Тайёр шуд
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => setAsking(true)}
          className={`${dark} max-sm:px-sm`}
        >
          Бекор кардан
        </button>
      </div>
      {asking && (
        <Confirm
          text={`Фармоиши № ${order.id} бекор карда шавад?`}
          note={`${money(order.total)} ба мизоҷ бармегардад`}
          yes="Бекор кардан"
          run={() => change("Cancelled")}
          close={() => setAsking(false)}
        />
      )}
    </li>
  );
}

function Handover({ order, reload, close }: Omit<CardProps, "products"> & { close: () => void }) {
  const { busy, failure, setFailure, change } = useStatus(order.id, reload);
  const [code, setCode] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current!.focus(), []);

  function give(event: FormEvent) {
    event.preventDefault();
    change("PickedUp", code.trim());
  }

  return (
    <Dialog title={`Фармоиши № ${order.id}`} close={close}>
      <ul className="flex flex-col gap-xs text-body-lg">
        {order.items.map(({ productId, name, quantity }) => (
          <li key={productId} className="wrap-anywhere">
            {quantity} × {name}
          </li>
        ))}
      </ul>
      <form onSubmit={give} className="flex flex-col gap-lg">
        <div className="flex flex-col gap-sm">
          <label htmlFor="pickup" className="text-label-lg">
            Коди мизоҷро нависед
          </label>
          <input
            id="pickup"
            ref={input}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={20}
            value={code}
            readOnly={busy}
            aria-invalid={!!failure}
            aria-describedby={failure ? "pickup-error" : undefined}
            onChange={(event) => {
              setCode(event.target.value.toUpperCase());
              setFailure("");
            }}
            className="h-20 w-full rounded-sm border border-border-strong bg-background px-md text-center text-[40px] font-bold tracking-wider"
          />
          {failure && (
            <p id="pickup-error" role="alert" className="text-label-lg text-brand-red">
              {failure}
            </p>
          )}
        </div>
        <button disabled={busy || !code.trim()} className={white}>
          Додан
        </button>
      </form>
    </Dialog>
  );
}

function Ready({ order, products, reload }: CardProps) {
  const { busy, failure, change } = useStatus(order.id, reload);
  const [giving, setGiving] = useState(false);
  const { pickupCode } = order;
  return (
    <li className="group min-w-0">
      <div className="relative h-24 pr-2xl after:absolute after:top-full after:left-0 after:h-[6px] after:w-full after:bg-seat-free group-last:after:w-screen">
        <OrderDrawings order={order} products={products} />
      </div>
      <div className="mt-[6px] flex flex-wrap items-center justify-between gap-x-lg gap-y-md pt-md pr-2xl">
        <div className="flex flex-col">
          <h3 className="text-headline-lg tabular-nums">№ {order.id}</h3>
          <When order={order} />
          <Walkin order={order} />
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => (pickupCode ? change("PickedUp", pickupCode) : setGiving(true))}
          className={white}
        >
          Додан
        </button>
      </div>
      {failure && (
        <p role="alert" className="mt-sm text-label-lg text-brand-red">
          {failure}
        </p>
      )}
      {giving && <Handover order={order} reload={reload} close={() => setGiving(false)} />}
    </li>
  );
}

function Board({ cinema }: { cinema: Cinema }) {
  const { data, error, retry } = useLoad(
    () => get<FoodOrder[]>(`foodorders/cinema/${cinema.id}`),
    [cinema.id],
  );
  const { data: products } = useLoad(
    () => get<Product[]>(`products?cinemaId=${cinema.id}`),
    [cinema.id],
  );
  const [tab, setTab] = useState("Paid");
  const [all, setAll] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => document.hidden || retry(), 10_000);
    return () => clearInterval(timer);
  });

  if (!data) return error ? <Problem text={error} retry={retry} /> : waiting;

  const given = data.filter(({ status }) => status === "PickedUp");
  const columns = [
    { status: "Paid", name: "Тайёр кардан", empty: "Ҳоло фармоиши нав нест", Card: Cooking },
    { status: "Ready", name: "Тайёр", empty: "Ҳоло фармоиши тайёр нест", Card: Ready },
  ].map((column) => ({
    ...column,
    orders: data.filter(({ status }) => status === column.status).sort((a, b) => a.id - b.id),
  }));

  return (
    <>
      {error && <Problem text={error} retry={retry} />}
      <div className="grid grid-cols-2 gap-sm md:hidden">
        {columns.map(({ status, name, orders }) => (
          <button
            key={status}
            type="button"
            aria-pressed={tab === status}
            onClick={() => setTab(status)}
            className={`${chip} gap-sm tabular-nums ${tab === status ? chosen : other}`}
          >
            {name} <span>{orders.length}</span>
          </button>
        ))}
      </div>
      <div className="md:grid md:grid-cols-2 md:items-start md:gap-3xl">
        {columns.map(({ status, name, empty, orders, Card }) => (
          <section
            key={status}
            aria-label={name}
            className={`flex min-w-0 flex-col gap-xl ${tab === status ? "" : "max-md:hidden"}`}
          >
            <h2 className="flex items-baseline gap-md text-headline-md max-md:hidden">
              {name}
              <span className="text-text-secondary tabular-nums">{orders.length}</span>
            </h2>
            {orders.length ? (
              <ul
                className={
                  status === "Paid"
                    ? "flex flex-col divide-y divide-border"
                    : "grid gap-y-2xl overflow-x-clip xl:grid-cols-2"
                }
              >
                {orders.map((order) => (
                  <Card key={order.id} order={order} products={products} reload={retry} />
                ))}
              </ul>
            ) : (
              <p className="text-body-lg text-text-secondary">{empty}</p>
            )}
          </section>
        ))}
      </div>
      {given.length > 0 && (
        <section className="flex flex-col items-start gap-lg">
          <h2 className="text-headline-md">Додашуда</h2>
          <ul className="grid w-full grid-cols-2 gap-lg md:grid-cols-4">
            {given.slice(0, all ? undefined : firstGiven).map((order) => (
              <li key={order.id} className="flex flex-col tabular-nums">
                <span className="text-title-lg">№ {order.id}</span>
                <span className="text-body-lg">{money(order.total)}</span>
                <When order={order} />
              </li>
            ))}
          </ul>
          {!all && given.length > firstGiven && (
            <button type="button" onClick={() => setAll(true)} className={dark}>
              Боз нишон додан
            </button>
          )}
        </section>
      )}
    </>
  );
}

export default function BarmanPage() {
  return (
    <AdminCinema title="Фармоишҳо">
      {(cinema) => <Board key={cinema.id} cinema={cinema} />}
    </AdminCinema>
  );
}
