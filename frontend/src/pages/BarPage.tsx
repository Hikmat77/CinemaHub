import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router";
import { get, type Cinema, type FoodOrder } from "../api";
import { useCity } from "../city";
import { waiting } from "../components/AdminCinema";
import BarMenu from "../components/BarMenu";
import BarOrder, { isActive, orderLink, OrderState } from "../components/BarOrder";
import Problem from "../components/Problem";
import { useLoad } from "../load";
import { control } from "../styles";
import { useUser } from "../user";

export default function BarPage() {
  const user = useUser();
  const { city, error: cityError, retry: retryCity } = useCity();
  const [params, setParams] = useSearchParams();
  const wanted = params.get("cinema");
  const id = params.get("order");
  const lastCity = useRef(city?.id);
  const [latest, setLatest] = useState<FoodOrder | null>(null);

  const cinemas = useLoad(async () => {
    if (!city) return null;
    const [near, all] = await Promise.all([
      get<Cinema[]>(`cinemas?cityId=${city.id}`),
      get<Cinema[]>("cinemas"),
    ]);
    return { near, all };
  }, [city?.id]);
  const orders = useLoad(
    async () => (user ? get<FoodOrder[]>("foodorders/my") : null),
    [user?.id, id],
  );

  const found = orders.data?.find((order) => String(order.id) === id);
  const isLatest = String(latest?.id) === id && (!found || found.status === "New");
  const order = id ? (isLatest ? latest! : found) : undefined;
  const active = orders.data?.filter(isActive) ?? [];
  const near = cinemas.data?.near ?? [];
  const cinema = cinemas.data?.all.find(({ name }) => name === wanted) ?? near[0];
  const choices = !cinema || near.some(({ id }) => id === cinema.id) ? near : [cinema, ...near];
  const watching = order ? isActive(order) : active.length > 0;

  useEffect(() => {
    if (!watching) return;
    const timer = setInterval(() => document.hidden || orders.retry(), 10_000);
    return () => clearInterval(timer);
  });

  useEffect(() => {
    if (lastCity.current && lastCity.current !== city?.id && !id) setParams({}, { replace: true });
    lastCity.current = city?.id;
  }, [city?.id]);

  function open(changes: Record<string, string>, replace = true) {
    setParams(changes, { replace });
    scrollTo(0, 0);
  }

  if (id && user === null)
    return <Navigate to="/login" state={{ from: `/bar?${params}` }} replace />;

  let content = waiting;
  if (order)
    content = (
      <BarOrder
        key={id}
        order={order}
        change={(paid) => {
          setLatest(paid);
          orders.retry();
          scrollTo(0, 0);
        }}
        reload={orders.retry}
        leave={() => open({ cinema: order.cinemaName })}
      />
    );
  else if (id && !orders.data)
    content = orders.error ? <Problem text={orders.error} retry={orders.retry} /> : waiting;
  else if (cityError) content = <Problem text={cityError} retry={retryCity} />;
  else if (cinemas.error) content = <Problem text={cinemas.error} retry={cinemas.retry} />;
  else if (cinema)
    content = (
      <BarMenu
        key={cinema.id}
        cinemaId={cinema.id}
        made={(made) => {
          setLatest(made);
          open({ cinema: made.cinemaName, order: String(made.id) }, false);
        }}
      />
    );
  else if (cinemas.data)
    content = <p className="text-body-lg text-text-secondary">Дар ин шаҳр ҳоло бар нест</p>;

  return (
    <main className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col gap-xl px-lg pt-xl lg:gap-2xl lg:px-2xl lg:pt-3xl">
      <div className="flex flex-wrap items-center justify-between gap-md">
        <h1 className="text-display-lg-mobile lg:text-headline-lg">
          Бари {order?.cinemaName ?? cinema?.name ?? "CinemaHub"}
        </h1>
        {!order && (
          <div className="flex flex-wrap items-center gap-x-xl gap-y-sm">
            {user && (
              <Link
                to="/bar/orders"
                className="inline-flex h-11 items-center text-label-lg underline underline-offset-4 hover:no-underline"
              >
                Фармоишҳои ман
              </Link>
            )}
            {cinema && choices.length > 1 && (
              <select
                aria-label="Кинотеатр"
                value={cinema.name}
                onChange={(event) => open({ cinema: event.target.value })}
                className={control}
              >
                {choices.map(({ id, name }) => (
                  <option key={id}>{name}</option>
                ))}
              </select>
            )}
          </div>
        )}
      </div>
      {!order && active.length > 0 && (
        <ul className="flex flex-col gap-sm">
          {active.map((order) => (
            <li key={order.id}>
              <Link
                to={orderLink(order)}
                className="inline-flex min-h-11 flex-wrap items-center gap-x-md text-body-lg hover:underline"
              >
                <OrderState order={order} />
                <span className="text-title-md tracking-wider">{order.pickupCode}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {content}
    </main>
  );
}
