import { Link } from "react-router";
import { get, getAll, type Cinema, type Overview, type SeatPlan, type Showtime } from "../api";
import Problem from "../components/Problem";
import { money } from "../components/TicketPaper";
import { useLoad } from "../load";
import { white } from "../styles";
import { dateOf, timeOf } from "../time";
import { useUser } from "../user";

const waiting = (
  <div
    role="status"
    aria-label="Бор мешавад"
    className="h-[240px] animate-pulse rounded-md bg-panel"
  />
);

async function loadShowtimes(date: string, cinemaId: number | null) {
  const showtimes = await getAll<Showtime>(`showtimes?date=${date}&cinemaId=${cinemaId ?? ""}`);
  const rows = await Promise.all(
    showtimes
      .filter(({ status }) => status === "Scheduled")
      .map(async (showtime) => {
        const { seats } = await get<SeatPlan>(`bookings/seat-map?showtimeId=${showtime.id}`);
        return {
          ...showtime,
          sold: seats.filter(({ state }) => state === "Sold").length,
          total: seats.filter(({ state }) => state !== "Broken").length,
        };
      }),
  );
  return rows.sort(
    (a, b) =>
      Date.parse(a.startsAt) - Date.parse(b.startsAt) || a.cinemaName.localeCompare(b.cinemaName),
  );
}

function Showtimes({ date, cinemaId }: { date: string; cinemaId: number | null }) {
  const { data, error, retry } = useLoad(() => loadShowtimes(date, cinemaId), [date, cinemaId]);
  return (
    <section className="flex flex-col gap-md">
      <h2 className="text-title-lg lg:text-headline-md">Сеансҳои имрӯз</h2>
      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        waiting
      ) : !data.length ? (
        <p className="text-body-lg text-text-secondary">Имрӯз сеанс нест</p>
      ) : (
        <table className="w-full text-left tabular-nums">
          <thead className="border-b border-border text-label-sm text-text-secondary">
            <tr className="*:py-sm *:pr-lg *:font-medium *:last:pr-0">
              <th scope="col">Вақт</th>
              <th scope="col">Филм</th>
              <th scope="col" className="hidden sm:table-cell">
                {cinemaId ? "Зал" : "Кинотеатр ва зал"}
              </th>
              <th scope="col" className="sm:w-[240px]">
                Пуршавӣ
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-body-md">
            {data.map(({ id, startsAt, movieTitle, cinemaName, hallName, sold, total }) => {
              const place = cinemaId ? hallName : `${cinemaName}, ${hallName}`;
              return (
                <tr key={id} className="*:py-md *:pr-lg *:last:pr-0">
                  <td className="text-title-md">{timeOf(startsAt)}</td>
                  <td className="wrap-anywhere">
                    <span className="text-label-lg">{movieTitle}</span>
                    <span className="block text-label-sm text-text-secondary sm:hidden">
                      {place}
                    </span>
                  </td>
                  <td className="hidden text-text-secondary sm:table-cell">{place}</td>
                  <td>
                    <div className="flex flex-col gap-xs sm:flex-row sm:items-center sm:gap-md">
                      <span className="whitespace-nowrap sm:order-last sm:w-20 sm:text-right">
                        {sold} аз {total}
                      </span>
                      <span aria-hidden className="h-1.5 grow rounded-full bg-surface-elevated">
                        <span
                          className="block h-full rounded-full bg-turquoise"
                          style={{ width: `${total ? (sold / total) * 100 : 0}%` }}
                        />
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}

function Numbers({ overview }: { overview: Overview }) {
  const { todayRevenue, monthRevenue, ticketsSoldToday, showtimesToday, occupancyToday } = overview;
  const small = [
    { name: "Билетҳои имрӯз", value: ticketsSoldToday.toLocaleString("ru") },
    { name: "Сеансҳои имрӯз", value: showtimesToday.toLocaleString("ru") },
    { name: "Пуршавии имрӯз", value: `${occupancyToday.toLocaleString("ru")}%` },
  ];
  return (
    <dl className="flex flex-col gap-xl tabular-nums [&_dt]:text-body-md [&_dt]:text-text-secondary">
      <div className="flex flex-col gap-xl sm:flex-row sm:items-end sm:gap-4xl">
        <div>
          <dt>Даромади имрӯз</dt>
          <dd className="text-[40px] leading-[1.2] font-bold tracking-tight lg:text-[64px]">
            {money(todayRevenue)}
          </dd>
        </div>
        <div className="lg:pb-sm">
          <dt>Даромади моҳ</dt>
          <dd className="text-headline-md lg:text-headline-lg">{money(monthRevenue)}</dd>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-lg border-y border-border py-lg lg:py-xl">
        {small.map(({ name, value }) => (
          <div key={name} className="flex flex-col justify-between gap-xs">
            <dt>{name}</dt>
            <dd className="text-headline-md lg:text-headline-lg">{value}</dd>
          </div>
        ))}
      </div>
    </dl>
  );
}

export default function DashboardPage() {
  const { cinemaId } = useUser()!;
  const { data, error, retry } = useLoad(() => get<Overview>("reports/overview"), [cinemaId]);
  const { data: cinema } = useLoad(
    async () => (cinemaId ? get<Cinema>(`cinemas/${cinemaId}`) : null),
    [cinemaId],
  );

  return (
    <main className="flex w-full max-w-[1200px] flex-col gap-2xl px-lg py-xl lg:gap-3xl lg:px-3xl lg:py-2xl">
      <div className="flex flex-col gap-lg sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-col gap-xs">
          <h1 className="text-display-lg-mobile lg:text-headline-lg">Омори имрӯз</h1>
          <p className="min-h-5 text-body-md text-text-secondary tabular-nums">
            {data && dateOf(data.date)}
            {data && (!cinemaId || cinema) && `, ${cinema?.name ?? "ҳамаи кинотеатрҳо"}`}
          </p>
        </div>
        <Link to="/admin/showtimes" state={{ adding: true }} className={`${white} shrink-0`}>
          Илова кардани сеанс
        </Link>
      </div>
      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        waiting
      ) : (
        <>
          <Numbers overview={data} />
          <Showtimes date={data.date} cinemaId={cinemaId} />
        </>
      )}
    </main>
  );
}
