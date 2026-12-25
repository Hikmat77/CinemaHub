import { Clock, Film, Percent, Popcorn, UserRound, X } from "lucide-react";
import { Navigate } from "react-router";
import {
  get,
  getAll,
  getPage,
  type AuditLog,
  type Cinema,
  type HallInfo,
  type Movie,
  type PriceRule,
  type Product,
  type Showtime,
} from "../api";
import { waiting } from "../components/AdminCinema";
import Pagination from "../components/Pagination";
import Period, { useFilter } from "../components/Period";
import { dayKeys, seatNames } from "../components/PriceRuleForm";
import Problem from "../components/Problem";
import { useLoad } from "../load";
import { isSuper, type Employee } from "../people";
import { control, dark } from "../styles";
import { dateOf, dateOfMoment, dayOf, shortDays, timeOf } from "../time";
import { useUser } from "../user";

const entities: Record<string, { name: string; Icon: typeof Film }> = {
  Showtime: { name: "Сеанс", Icon: Clock },
  Movie: { name: "Филм", Icon: Film },
  PriceRule: { name: "Қоидаи нарх", Icon: Percent },
  Product: { name: "Маҳсулот", Icon: Popcorn },
  Employee: { name: "Корманд", Icon: UserRound },
};
const actions = {
  Create: { name: "илова шуд", color: "text-turquoise" },
  Update: { name: "иваз шуд", color: "text-text-secondary" },
  Delete: { name: "нест шуд", color: "text-brand-red" },
};
const fields: Record<string, string> = {
  Title: "Ном",
  Name: "Ном",
  Description: "Тавсиф",
  Director: "Режиссёр",
  Language: "Забон",
  DurationMinutes: "Давомнокӣ, дақиқа",
  AgeLimit: "Синну сол",
  ReleaseDate: "Санаи баромад",
  PosterUrl: "Постер",
  TrailerUrl: "Трейлер",
  Status: "Ҳолат",
  Rating: "Баҳо",
  MovieId: "Филм",
  HallId: "Зал",
  StartsAt: "Оғоз",
  EndsAt: "Анҷом",
  BasePrice: "Нарх",
  DiscountPercent: "Тахфиф, %",
  CinemaId: "Кинотеатр",
  UserId: "Корбар, №",
  Position: "Вазифа",
  HiredAt: "Санаи қабул",
  IsActive: "Фаъол",
  Days: "Рӯзҳо",
  FromTime: "Аз соати",
  ToTime: "То соати",
  SeatType: "Ҷойҳо",
  Percent: "Фоиз",
  Category: "Категория",
  Price: "Нарх",
  Stock: "Анбор",
};
const words: Record<string, string> = {
  ComingSoon: "Ба наздикӣ",
  NowShowing: "Ҳоло дар кино",
  Finished: "Тамом шуд",
  Scheduled: "Ба нақша гирифта",
  Cancelled: "Бекор шуд",
  Popcorn: "Попкорн",
  Combo: "Комбо",
  Drink: "Нӯшокӣ",
  Snack: "Хӯриш",
  ...seatNames,
};

type Values = Record<string, string | number | boolean | null>;
type Names = {
  movies: Movie[];
  cinemas: Cinema[];
  rooms: HallInfo[];
  products: Product[];
  rules: PriceRule[];
  employees: Employee[];
};

async function loadNames(): Promise<Names> {
  const cinemas = await get<Cinema[]>("cinemas");
  const perCinema = <T,>(load: (id: number) => Promise<T[]>) =>
    Promise.all(cinemas.map(({ id }) => load(id))).then((lists) => lists.flat());
  const [movies, rooms, products, rules, employees] = await Promise.all([
    getAll<Movie>("movies"),
    perCinema((id) => get<HallInfo[]>(`halls/cinema/${id}`)),
    perCinema((id) => get<Product[]>(`products?cinemaId=${id}`)),
    get<PriceRule[]>("pricerules"),
    getAll<Employee>("employees"),
  ]);
  return { cinemas, movies, rooms, products, rules, employees };
}

async function loadShowtimes(logs: AuditLog[]) {
  const ids = new Set(
    logs.filter(({ entityName }) => entityName === "Showtime").map(({ entityId }) => entityId),
  );
  const showtimes = await Promise.all(
    [...ids].map((id) => get<Showtime>(`showtimes/${id}`).catch(() => null)),
  );
  return showtimes.filter((showtime) => showtime !== null);
}

const valuesOf = (text: string | null) => (text ? (JSON.parse(text) as Values) : {});
const nameById = (list: { id: number; name: string }[] | undefined, id: unknown) =>
  list?.find((item) => item.id === id)?.name;

function show(key: string, value: Values[string] | undefined, names: Names | null) {
  if (value === null || value === undefined || value === "") return "холӣ";
  if (value === true) return "ҳа";
  if (value === false) return "не";
  if (key === "MovieId") return names?.movies.find(({ id }) => id === value)?.title ?? `№ ${value}`;
  if (key === "CinemaId") return nameById(names?.cinemas, value) ?? `№ ${value}`;
  if (key === "HallId") return nameById(names?.rooms, value) ?? `№ ${value}`;
  if (typeof value === "number") return value.toLocaleString("ru");
  if (key === "StartsAt" || key === "EndsAt") return `${dateOfMoment(value)}, ${timeOf(value)}`;
  if (key === "ReleaseDate" || key === "HiredAt") return dateOf(value);
  if (key === "FromTime" || key === "ToTime") return value.slice(0, 5);
  if (key === "Days")
    return value
      .split(", ")
      .map((day) => shortDays[dayKeys.indexOf(day)])
      .join(", ");
  return words[value] ?? value;
}

function ownName({ oldValues, newValues }: AuditLog) {
  const { Title, Name } = { ...valuesOf(oldValues), ...valuesOf(newValues) };
  return Title ?? Name;
}

function titleOf(log: AuditLog, logs: AuditLog[], names: Names | null, showtimes: Showtime[]) {
  const { entityName, entityId } = log;
  const own = ownName(log);
  if (own) return String(own);
  const finders: Record<string, () => string | undefined> = {
    Showtime: () => showtimes.find(({ id }) => id === entityId)?.movieTitle,
    Movie: () => names?.movies.find(({ id }) => id === entityId)?.title,
    Product: () => nameById(names?.products, entityId),
    PriceRule: () => nameById(names?.rules, entityId),
    Employee: () => names?.employees.find(({ id }) => id === entityId)?.fullName,
  };
  return (
    finders[entityName]?.() ??
    logs
      .filter((one) => one.entityName === entityName && one.entityId === entityId)
      .map(ownName)
      .find(Boolean) ??
    `№ ${entityId}`
  );
}

type EntryProps = {
  log: AuditLog;
  logs: AuditLog[];
  names: Names | null;
  showtimes: Showtime[];
  byUser: (id: number) => void;
};

function Entry({ log, logs, names, showtimes, byUser }: EntryProps) {
  const { userId, userFullName, action, entityName, createdAt } = log;
  const { name, Icon } = entities[entityName] ?? { name: entityName, Icon: Clock };
  const before = valuesOf(log.oldValues);
  const after = valuesOf(log.newValues);
  const keys = Object.keys(action === "Delete" ? before : after).filter((key) => fields[key]);
  const showtime =
    entityName === "Showtime" ? showtimes.find(({ id }) => id === log.entityId) : undefined;

  const list = (
    <dl className="grid gap-x-lg gap-y-xs text-body-md tabular-nums sm:grid-cols-[minmax(0,140px)_minmax(0,1fr)]">
      {keys.map((key) => (
        <div key={key} className="contents">
          <dt className="text-text-secondary">{fields[key]}</dt>
          <dd className="wrap-anywhere max-sm:mb-xs">
            {action === "Update" && (
              <>
                <span className="text-text-secondary">{show(key, before[key], names)}</span>
                {" → "}
              </>
            )}
            {show(key, action === "Delete" ? before[key] : after[key], names)}
          </dd>
        </div>
      ))}
    </dl>
  );

  return (
    <li className="flex gap-lg">
      <Icon size={32} strokeWidth={1.5} aria-hidden className="shrink-0" />
      <div className="flex min-w-0 grow flex-col gap-sm">
        <div>
          <p className="text-body-md text-text-secondary">
            {name} <span className={actions[action].color}>{actions[action].name}</span>
          </p>
          <h3 className="text-title-lg wrap-anywhere">{titleOf(log, logs, names, showtimes)}</h3>
          {showtime && (
            <p className="text-body-md text-text-secondary tabular-nums">
              {dateOfMoment(showtime.startsAt)}, {timeOf(showtime.startsAt)}, {showtime.cinemaName},{" "}
              {showtime.hallName}
            </p>
          )}
        </div>
        {keys.length > 0 &&
          (action === "Update" ? (
            list
          ) : (
            <details>
              <summary className="w-fit cursor-pointer py-xs text-label-lg text-text-secondary hover:text-primary">
                Тафсилот
              </summary>
              <div className="pt-sm">{list}</div>
            </details>
          ))}
        <p className="text-body-md text-text-secondary tabular-nums">
          {timeOf(createdAt)},{" "}
          {userId ? (
            <button
              type="button"
              onClick={() => byUser(userId)}
              className="text-primary underline underline-offset-4"
            >
              <span className="sr-only">Танҳо амалҳои </span>
              {userFullName ?? `№ ${userId}`}
            </button>
          ) : (
            "система"
          )}
        </p>
      </div>
    </li>
  );
}

function Journal() {
  const { params, filter } = useFilter();
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const entity = params.get("entity") ?? "";
  const user = params.get("user") ?? "";
  const page = params.get("page") ?? "1";
  const { data, error, loading, retry } = useLoad(async () => {
    const query = new URLSearchParams({ pageNumber: page, pageSize: "20" });
    if (from) query.set("from", from);
    if (to) query.set("to", to);
    if (entity) query.set("entityName", entity);
    if (user) query.set("userId", user);
    const logs = await getPage<AuditLog>(`auditlogs?${query}`);
    return { ...logs, showtimes: await loadShowtimes(logs.items) };
  }, [from, to, entity, user, page]);
  const { data: names } = useLoad(loadNames, []);

  const items = data?.items ?? [];
  const days = [...new Set(items.map(({ createdAt }) => dayOf(createdAt)))];

  function byUser(id: number) {
    filter({ user: String(id) });
    scrollTo(0, 0);
  }

  return (
    <main className="flex w-full max-w-[1200px] flex-col gap-xl px-lg py-xl lg:px-3xl lg:py-2xl">
      <h1 className="text-display-lg-mobile lg:text-headline-lg">Журнал</h1>
      <Period from={from} to={to}>
        <select
          aria-label="Чӣ иваз шуд"
          value={entity}
          onChange={(event) => filter({ entity: event.target.value })}
          className={`${control} max-sm:w-full`}
        >
          <option value="">Ҳама тағйирот</option>
          {Object.entries(entities).map(([value, { name }]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
        {(user || from || to) && (
          <button
            type="button"
            onClick={() => filter({ user: "", from: "", to: "" })}
            className={`${dark} order-last min-w-0 max-sm:w-full`}
          >
            <X size={18} aria-hidden className="shrink-0" />
            <span className="sr-only">Нест кардани филтр: </span>
            <span className="truncate">
              {user
                ? (items.find(({ userId }) => String(userId) === user)?.userFullName ?? `№ ${user}`)
                : "Ҳамаи рӯзҳо"}
            </span>
          </button>
        )}
      </Period>
      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        waiting
      ) : !items.length ? (
        <p role="status" className="text-body-lg text-text-secondary">
          Тағйирот нест
        </p>
      ) : (
        <div aria-busy={loading} className="flex max-w-[800px] flex-col gap-2xl pt-md">
          {days.map((day) => (
            <section key={day} className="flex flex-col gap-xl">
              <h2 className="text-headline-md tabular-nums">{day}</h2>
              <ul className="flex flex-col gap-2xl">
                {items
                  .filter(({ createdAt }) => dayOf(createdAt) === day)
                  .map((log) => (
                    <Entry
                      key={log.id}
                      log={log}
                      logs={items}
                      names={names}
                      showtimes={data.showtimes}
                      byUser={byUser}
                    />
                  ))}
              </ul>
            </section>
          ))}
          <Pagination total={data.totalPages} onClick={() => scrollTo(0, 0)} />
        </div>
      )}
    </main>
  );
}

export default function AdminJournalPage() {
  return isSuper(useUser()!) ? <Journal /> : <Navigate to="/admin" replace />;
}
