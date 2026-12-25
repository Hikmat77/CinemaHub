import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router";
import { get, send, type FoodOrder, type Product } from "../api";
import { waiting } from "../components/AdminCinema";
import BarDrawing, { OrderDrawings, type OrderProps } from "../components/BarDrawing";
import { isActive, orderLink, OrderState } from "../components/BarOrder";
import Problem from "../components/Problem";
import { money } from "../components/TicketPaper";
import { useLoad } from "../load";
import { dark, white } from "../styles";
import { dateOfMoment } from "../time";
import { useUser } from "../user";

const firstPast = 8;

function Unpaid({ order, products, reload }: OrderProps & { reload: () => void }) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  async function cancel() {
    setBusy(true);
    setFailure("");
    try {
      await send("PATCH", `foodorders/${order.id}/status`, { status: "Cancelled" });
    } catch (reason) {
      setFailure((reason as Error).message);
      setBusy(false);
    }
    reload();
  }

  return (
    <li className="flex flex-col gap-md">
      <div className="flex flex-wrap items-center gap-x-lg gap-y-lg sm:gap-x-2xl">
        <div className="h-16 min-w-0 flex-1 sm:w-[200px] sm:flex-none">
          <OrderDrawings order={order} products={products} />
        </div>
        <div className="min-w-0 sm:grow">
          <p className="text-headline-md tabular-nums">{money(order.total)}</p>
          <p className="text-body-md text-text-secondary">{order.cinemaName}</p>
        </div>
        <div className="grid grid-cols-2 gap-sm max-sm:w-full">
          <Link to={orderLink(order)} className={`${white} max-sm:px-sm`}>
            Пардохт кардан
          </Link>
          <button type="button" disabled={busy} onClick={cancel} className={`${dark} max-sm:px-sm`}>
            Бекор кардан
          </button>
        </div>
      </div>
      {failure && (
        <p role="alert" className="text-label-lg text-brand-red">
          {failure}
        </p>
      )}
    </li>
  );
}

function Orders() {
  const { data, error, retry } = useLoad(() => get<FoodOrder[]>("foodorders/my"), []);
  const cinemaIds = [...new Set(data?.map(({ cinemaId }) => cinemaId))].sort().join();
  const { data: products } = useLoad(async () => {
    if (!cinemaIds) return null;
    const bars = await Promise.all(
      cinemaIds
        .split(",")
        .map((id) => get<Product[]>(`products?cinemaId=${id}`).catch(() => [] as Product[])),
    );
    return bars.flat();
  }, [cinemaIds]);
  const [all, setAll] = useState(false);
  const watching = data?.some(isActive);

  useEffect(() => {
    if (!watching) return;
    const timer = setInterval(() => document.hidden || retry(), 10_000);
    return () => clearInterval(timer);
  });

  if (!data) return error ? <Problem text={error} retry={retry} /> : waiting;
  if (!data.length)
    return (
      <div className="flex flex-col items-start gap-lg">
        <div className="h-[156px] w-[130px]">
          <BarDrawing product={{ category: "Popcorn", name: "Попкорн", stock: 1 }} />
        </div>
        <p className="text-title-lg">Ҳоло фармоиш надоред</p>
        <Link to="/bar" className={white}>
          Ба бар
        </Link>
      </div>
    );

  const active = data
    .filter(isActive)
    .sort((a, b) => Number(b.status === "Ready") - Number(a.status === "Ready"));
  const unpaid = data.filter(({ status }) => status === "New");
  const past = data.filter(({ status }) => status === "PickedUp" || status === "Cancelled");

  return (
    <>
      {active.length > 0 && (
        <ul
          aria-label="Фармоишҳои ҷорӣ"
          className="grid gap-y-2xl overflow-x-clip sm:grid-cols-2 lg:grid-cols-3"
        >
          {active.map((order) => (
            <li key={order.id} className="group min-w-0">
              <Link to={orderLink(order)} className="flex flex-col">
                <span className="relative block h-[132px] pr-3xl after:absolute after:top-full after:left-0 after:h-[6px] after:w-full after:bg-seat-free group-last:after:w-screen lg:h-[156px]">
                  <OrderDrawings order={order} products={products} />
                </span>
                <span className="mt-[6px] pt-md text-[44px] leading-tight font-bold tracking-wider lg:text-[56px]">
                  {order.pickupCode}
                </span>
                <span className="text-title-md">
                  <OrderState order={order} />
                </span>
                <span className="text-body-md text-text-secondary tabular-nums">
                  № {order.id}, {order.cinemaName}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {unpaid.length > 0 && (
        <section className="flex flex-col gap-xl">
          <h2 className="text-headline-md">Пардохтнашуда</h2>
          <ul className="flex flex-col gap-2xl">
            {unpaid.map((order) => (
              <Unpaid key={order.id} order={order} products={products} reload={retry} />
            ))}
          </ul>
        </section>
      )}
      {past.length > 0 && (
        <section className="flex flex-col items-start gap-xl">
          <h2 className="text-headline-md">Пештара</h2>
          <ul className="grid w-full grid-cols-2 gap-x-lg gap-y-2xl sm:grid-cols-3 lg:grid-cols-4">
            {past.slice(0, all ? undefined : firstPast).map((order) => {
              const cancelled = order.status === "Cancelled";
              return (
                <li key={order.id} className="min-w-0">
                  <Link to={orderLink(order)} className="flex flex-col tabular-nums">
                    <span className={`mb-md block h-20 ${cancelled ? "opacity-50 grayscale" : ""}`}>
                      <OrderDrawings order={order} products={products} />
                    </span>
                    <span className={`text-title-lg ${cancelled ? "text-text-secondary" : ""}`}>
                      {cancelled ? "Бекоршуда" : money(order.total)}
                    </span>
                    <span className="text-body-md text-text-secondary">
                      {dateOfMoment(order.createdAt)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {!all && past.length > firstPast && (
            <button type="button" onClick={() => setAll(true)} className={dark}>
              Боз нишон додан
            </button>
          )}
        </section>
      )}
    </>
  );
}

export default function BarOrdersPage() {
  const user = useUser();
  if (user === null) return <Navigate to="/login" state={{ from: "/bar/orders" }} replace />;
  return (
    <main className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col gap-2xl px-lg py-2xl lg:gap-3xl lg:px-2xl lg:py-3xl">
      <h1 className="text-display-lg-mobile lg:text-display-lg">Фармоишҳои ман</h1>
      {user && <Orders key={user.id} />}
    </main>
  );
}
