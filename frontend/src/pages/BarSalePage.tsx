import { CircleCheck } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { get, send, type Cinema, type FoodOrder, type Product } from "../api";
import AdminCinema, { waiting } from "../components/AdminCinema";
import BarDrawing from "../components/BarDrawing";
import { limitOf, onShelf } from "../components/BarMenu";
import Counter from "../components/Counter";
import { PayMethod } from "../components/DeskPayment";
import Dialog from "../components/Dialog";
import Problem from "../components/Problem";
import TestCards from "../components/TestCards";
import { money } from "../components/TicketPaper";
import { useLoad } from "../load";
import { dark, quiet, white } from "../styles";

type Cart = Record<number, number>;

const readCart = () => JSON.parse(sessionStorage.getItem("barSale") ?? "{}") as Cart;

function Alert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-label-lg text-brand-red">
      {children}
    </p>
  );
}

function Sold({ sold, next }: { sold: FoodOrder; next: () => void }) {
  const [order, setOrder] = useState(sold);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const { id, pickupCode, total, items } = order;

  async function give() {
    setBusy(true);
    setFailure("");
    try {
      if (order.status === "Paid")
        setOrder(await send<FoodOrder>("PATCH", `foodorders/${id}/status`, { status: "Ready" }));
      await send("PATCH", `foodorders/${id}/status`, { status: "PickedUp", pickupCode });
      next();
    } catch (reason) {
      setFailure((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="flex max-w-[600px] flex-col gap-xl">
      <div>
        <h2 role="status" className="flex items-center gap-sm text-title-md">
          <CircleCheck size={20} aria-hidden className="shrink-0 text-turquoise" />
          Пардохт қабул шуд, {money(total)}
        </h2>
        <p className="mt-sm text-[56px] leading-tight font-bold tracking-wider lg:text-[88px]">
          {pickupCode}
        </p>
        <p className="text-title-lg tabular-nums">Фармоиши № {id}</p>
      </div>
      <ul className="flex flex-col gap-xs text-body-lg">
        {items.map(({ productId, name, quantity }) => (
          <li key={productId} className="wrap-anywhere">
            {quantity} × {name}
          </li>
        ))}
      </ul>
      {failure && <Alert>{failure}</Alert>}
      <div className="grid gap-sm sm:grid-cols-2">
        <button type="button" disabled={busy} onClick={give} className={white}>
          Додан
        </button>
        <button type="button" disabled={busy} onClick={next} className={dark}>
          Баъдтар тайёр мешавад
        </button>
      </div>
    </div>
  );
}

function Sale({ cinema }: { cinema: Cinema }) {
  const { data, error, retry } = useLoad(
    () => get<Product[]>(`products?cinemaId=${cinema.id}`),
    [cinema.id],
  );
  const [cart, setCart] = useState(readCart);
  const [method, setMethod] = useState("Cash");
  const [card, setCard] = useState("ok");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [paying, setPaying] = useState(false);
  const [sold, setSold] = useState<FoodOrder | null>(null);

  function save(next: Cart) {
    setCart(next);
    sessionStorage.setItem("barSale", JSON.stringify(next));
    setFailure("");
  }

  if (sold)
    return (
      <Sold
        sold={sold}
        next={() => {
          setSold(null);
          scrollTo(0, 0);
        }}
      />
    );
  if (!data) return error ? <Problem text={error} retry={retry} /> : waiting;

  const products = onShelf(data);
  if (!products.length)
    return <p className="text-body-lg text-text-secondary">Дар ин бар ҳоло чизе нест</p>;

  const countOf = (product: Product) => Math.min(cart[product.id] ?? 0, limitOf(product));
  const lines = products.filter((product) => countOf(product) > 0);
  const total = lines.reduce((sum, product) => sum + product.price * countOf(product), 0);
  const count = lines.reduce((sum, product) => sum + countOf(product), 0);

  async function sell(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setFailure("");
    try {
      const { id } = await send<FoodOrder>("POST", "foodorders", {
        cinemaId: cinema.id,
        items: lines.map((product) => ({ productId: product.id, quantity: countOf(product) })),
      });
      try {
        const testCard = method === "Cash" ? null : card;
        const paid = await send<FoodOrder>("POST", `foodorders/${id}/pay`, { method, testCard });
        save({});
        setMethod("Cash");
        setCard("ok");
        setPaying(false);
        setSold(paid);
        scrollTo(0, 0);
      } catch (reason) {
        await send("PATCH", `foodorders/${id}/status`, { status: "Cancelled" }).catch(() => null);
        throw reason;
      }
    } catch (reason) {
      setFailure((reason as Error).message);
    }
    retry();
    setBusy(false);
  }

  const payment = (
    <form onSubmit={sell} className="flex flex-col gap-lg tabular-nums">
      <ul className="flex flex-col gap-sm text-body-lg">
        {lines.map((product) => (
          <li key={product.id} className="flex justify-between gap-lg">
            <span className="min-w-0 wrap-anywhere">
              {countOf(product)} × {product.name}
            </span>
            <span className="shrink-0">
              {(product.price * countOf(product)).toLocaleString("ru")}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-display-lg">{money(total)}</p>
      <PayMethod
        value={method}
        choose={(value) => {
          setMethod(value);
          setFailure("");
        }}
      />
      {method === "TestCard" && (
        <TestCards
          value={card}
          choose={(value) => {
            setCard(value);
            setFailure("");
          }}
        />
      )}
      {failure && <Alert>{failure}</Alert>}
      <button disabled={busy} className={white}>
        Пардохт қабул шуд
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          save({});
          setPaying(false);
        }}
        className={`${quiet} self-start`}
      >
        Ҳамаро тоза кардан
      </button>
    </form>
  );

  return (
    <div className="flex grow flex-col gap-2xl lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <ul className="grid grid-cols-2 gap-y-[40px] overflow-x-clip sm:grid-cols-3 lg:grid-cols-2 min-[72rem]:grid-cols-3 xl:grid-cols-4">
        {products.map((product) => {
          const limit = limitOf(product);
          const value = countOf(product);
          return (
            <li key={product.id} className="group flex min-w-0 flex-col text-center tabular-nums">
              <button
                type="button"
                tabIndex={-1}
                aria-hidden
                disabled={busy || value === limit}
                onClick={() => save({ ...cart, [product.id]: value + 1 })}
                className="relative flex h-20 items-end px-sm after:absolute after:top-full after:left-0 after:h-[6px] after:w-full after:bg-seat-free group-last:after:w-screen"
              >
                <BarDrawing product={product} />
              </button>
              <div className="mt-[6px] flex grow flex-col items-center gap-xs px-xs pt-sm">
                <p className={`text-body-md wrap-anywhere ${limit ? "" : "text-text-secondary"}`}>
                  {product.name}
                </p>
                <p className="mt-auto flex items-baseline gap-sm">
                  <span className={`text-title-lg ${limit ? "text-amber" : "text-text-secondary"}`}>
                    {product.price.toLocaleString("ru")}
                  </span>
                  {limit > 0 && (
                    <span className="text-label-sm text-text-secondary">боқӣ {product.stock}</span>
                  )}
                </p>
                {limit ? (
                  <Counter
                    name={product.name}
                    value={value}
                    limit={limit}
                    busy={busy}
                    change={(value) => save({ ...cart, [product.id]: value })}
                  />
                ) : (
                  <span className="flex h-11 items-center text-label-lg text-text-secondary">
                    Тамом шуд
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <section
        aria-label="Фармоиш"
        className="sticky top-2xl border-l border-border pl-2xl max-lg:hidden"
      >
        {count ? (
          payment
        ) : (
          <p className="text-body-lg text-text-secondary">Маҳсулотро интихоб кунед</p>
        )}
      </section>
      {count > 0 && (
        <div className="sticky bottom-0 z-10 -mx-lg mt-auto flex items-center justify-between gap-lg border-t border-border bg-background p-lg tabular-nums lg:hidden">
          <p className="flex flex-col">
            <span className="text-label-sm text-text-secondary">{count} дона</span>
            <span className="text-title-lg">{money(total)}</span>
          </p>
          <button type="button" onClick={() => setPaying(true)} className={white}>
            Пардохт
          </button>
        </div>
      )}
      {paying && count > 0 && (
        <Dialog title="Пардохт" close={() => setPaying(false)}>
          {payment}
        </Dialog>
      )}
    </div>
  );
}

export default function BarSalePage() {
  return (
    <AdminCinema title="Фурӯш">{(cinema) => <Sale key={cinema.id} cinema={cinema} />}</AdminCinema>
  );
}
