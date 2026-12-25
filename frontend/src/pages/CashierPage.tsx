import { useSearchParams } from "react-router";
import { get, getAll, serverNow, type Cinema, type Showtime } from "../api";
import AdminCinema, { waiting } from "../components/AdminCinema";
import DeskSale from "../components/DeskSale";
import Problem from "../components/Problem";
import { Discount, halls, priceOf } from "../components/Showtimes";
import Sold, { lastSale } from "../components/Sold";
import { useLoad } from "../load";
import { control, dark } from "../styles";
import { isoOf, timeOf } from "../time";
import { useUser } from "../user";

type Go = (changes: Record<string, string>) => void;

function Showtimes({ cinema, go }: { cinema: Cinema; go: Go }) {
  const user = useUser()!;
  const [params] = useSearchParams();
  const now = serverNow();
  const today = isoOf(new Date(now).toISOString());
  const given = params.get("date") ?? "";
  const date = Date.parse(given) && given > today ? given : today;
  const { data, error, loading, retry } = useLoad(
    () => getAll<Showtime>(`showtimes?cinemaId=${cinema.id}&date=${date}`),
    [cinema.id, date],
  );
  const list = data?.filter(
    ({ status, startsAt }) => status === "Scheduled" && Date.parse(startsAt) > now,
  );
  const last = lastSale(user.id);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-md">
        <input
          type="date"
          aria-label="Сана"
          value={date}
          min={today}
          onChange={(event) => event.target.value && go({ date: event.target.value })}
          className={`${control} max-sm:grow`}
        />
        {last && (
          <button
            type="button"
            onClick={() => go({ done: String(last.bookingId) })}
            className={`${dark} max-sm:grow`}
          >
            Билетҳои охирин
          </button>
        )}
      </div>
      {error ? (
        <Problem text={error} retry={retry} />
      ) : !list ? (
        waiting
      ) : !list.length ? (
        <p role="status" className="text-body-lg text-text-secondary">
          {loading ? "" : "Дар ин рӯз сеанс нест"}
        </p>
      ) : (
        <ul
          aria-busy={loading}
          className={`divide-y divide-border border-y border-border ${loading ? "opacity-50" : ""}`}
        >
          {list.map((showtime) => {
            const { id, startsAt, movieTitle, hallName, hallType, discountPercent } = showtime;
            const hall = `${hallName}, ${halls[hallType]}`;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => go({ showtime: String(id) })}
                  className="flex min-h-14 w-full items-center gap-lg py-sm text-left -outline-offset-2 hover:bg-panel lg:px-md"
                >
                  <span className="w-14 shrink-0 text-title-lg tabular-nums">
                    {timeOf(startsAt)}
                  </span>
                  <span className="flex min-w-0 grow flex-col md:flex-row md:items-center">
                    <span className="text-title-md wrap-anywhere md:w-3/5">{movieTitle}</span>
                    <span className="text-body-md text-text-secondary">{hall}</span>
                  </span>
                  <span className="flex shrink-0 items-center justify-end gap-sm text-label-lg tabular-nums md:w-36">
                    <Discount percent={discountPercent} />
                    {priceOf(showtime)} сомонӣ
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function Desk({ cinema }: { cinema: Cinema }) {
  const user = useUser()!;
  const [params, setParams] = useSearchParams();
  const id = params.get("showtime");
  const { data, error, retry } = useLoad(
    async () => (id ? get<Showtime>(`showtimes/${id}`) : null),
    [id],
  );
  const showtime = data && String(data.id) === id ? data : null;
  const sale = lastSale(user.id);

  function go(changes: Record<string, string>) {
    const next = new URLSearchParams();
    for (const name of ["cinema", "date"]) {
      const value = params.get(name);
      if (value) next.set(name, value);
    }
    for (const [name, value] of Object.entries(changes)) next.set(name, value);
    setParams(next, { replace: true });
    scrollTo(0, 0);
  }

  if (sale && params.get("done") === String(sale.bookingId))
    return <Sold sale={sale} next={() => go({})} />;
  if (id && error) return <Problem text={error} retry={retry} />;
  if (id && !showtime) return waiting;
  if (showtime?.cinemaName === cinema.name)
    return <DeskSale key={showtime.id} showtime={showtime} go={go} />;
  return <Showtimes cinema={cinema} go={go} />;
}

export default function CashierPage() {
  return <AdminCinema title="Касса">{(cinema) => <Desk cinema={cinema} />}</AdminCinema>;
}
