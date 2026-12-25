import {
  Armchair,
  Ban,
  Banknote,
  Bell,
  CalendarX,
  Clapperboard,
  Ticket,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router";
import { get, getAll, getPage, send, type Movie, type Notification } from "../api";
import { waiting } from "../components/AdminCinema";
import BarDrawing from "../components/BarDrawing";
import Pagination from "../components/Pagination";
import { posterOf } from "../components/Poster";
import Problem from "../components/Problem";
import { money } from "../components/TicketPaper";
import { useLoad } from "../load";
import { dark } from "../styles";
import { dayOf, timeOf } from "../time";
import { useUser } from "../user";

const returned = "/tickets?tab=cancelled";
const kinds: Record<string, { Icon?: LucideIcon; to?: string }> = {
  "Билет тайёр аст": { Icon: Ticket, to: "/tickets" },
  "Билет аз они шумост": { Icon: Ticket, to: "/tickets" },
  "Билет фурӯхта нашуд": { Icon: Ticket, to: "/tickets" },
  "Билети шумо фурӯхта шуд": { Icon: Banknote, to: "/market" },
  "Билет баргашт": { Icon: Banknote, to: returned },
  "Сеанс бекор шуд": { Icon: CalendarX, to: returned },
  "Сеанс кушода шуд!": { Icon: Ticket, to: "/tickets" },
  "Пешниҳоди шумо қабул шуд": { Icon: Clapperboard, to: "/screenings" },
  "Пешниҳоди шумо рад шуд": { Icon: Clapperboard, to: "/screenings" },
  "Одам ҷамъ нашуд, пул баргашт": { Icon: Banknote, to: "/screenings" },
  "Фармоиш тайёр аст": { to: "/bar/orders" },
  "Фармоиш бекор шуд": { to: "/bar/orders" },
  "Ҳамроҳ: сеанс интихоб шуд": { Icon: Users, to: "/rooms" },
  "Ҷой озод шуд": { Icon: Armchair, to: "/schedule" },
  "Пул баргашт": { Icon: Banknote },
  "Брон муваққатан баста шуд": { Icon: Ban },
};
const other = { Icon: Bell };

function partsOf(body: string) {
  const code = body.match(/^Коди гирифтан: (\S+)$/)?.[1];
  if (code) return { big: code, rest: "Коди гирифтан" };
  const sum = body.match(/[:,.]?\s*(\d+[.,]\d\d) сомонӣ баргашт/);
  if (!sum) return { rest: body };
  return {
    big: `+${money(Number(sum[1].replace(",", ".")))}`,
    rest: body.replace(sum[0], "").replace(/^[.\s]+/, ""),
  };
}

function Picture({ Icon, movie }: { Icon?: LucideIcon; movie?: Movie }) {
  const [broken, setBroken] = useState(false);
  const poster = movie && posterOf(movie);
  if (poster && !broken)
    return (
      <img
        src={poster}
        alt=""
        loading="lazy"
        onError={() => setBroken(true)}
        className="h-[84px] w-full rounded-sm object-cover lg:h-24"
      />
    );
  if (Icon) return <Icon size={40} strokeWidth={1.5} aria-hidden />;
  return (
    <div className="h-14 w-full">
      <BarDrawing product={{ category: "Drink", name: "Кола", stock: 1 }} />
    </div>
  );
}

type ItemProps = { item: Notification; movies: Movie[] | null; read: () => void };

function Item({ item, movies, read }: ItemProps) {
  const { title, body, isRead, createdAt } = item;
  const { Icon, to }: (typeof kinds)[string] = kinds[title] ?? other;
  const { big, rest } = partsOf(body);
  const film = body.match(/«(.+?)»/)?.[1];
  const movie = movies?.find((one) => one.title === film);
  const room = to === "/rooms" && body.match(/\(([A-Z\d]{6})\)/)?.[1];
  const link = room ? `/rooms/${room}` : to === "/schedule" && movie ? `/movies/${movie.id}` : to;
  const name = (
    <>
      {!isRead && <span className="sr-only">Нахонда: </span>}
      {title}
    </>
  );
  const cover = "text-left after:absolute after:inset-0 group-hover:underline";

  return (
    <li className="group relative flex gap-lg">
      <div
        className={`flex min-h-14 w-14 shrink-0 items-center justify-center self-start *:max-h-24 lg:w-16 ${isRead ? "opacity-50" : ""}`}
      >
        <Picture Icon={Icon} movie={movie} />
      </div>
      <div className={`flex min-w-0 grow flex-col gap-xs ${isRead ? "text-text-secondary" : ""}`}>
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-lg">
          <h3 className="text-title-md lg:text-title-lg">
            {!isRead && (
              <span
                aria-hidden
                className="mr-sm inline-block size-[10px] rounded-full bg-brand-red"
              />
            )}
            {link ? (
              <Link to={link} onClick={() => isRead || read()} className={cover}>
                {name}
              </Link>
            ) : isRead ? (
              name
            ) : (
              <button type="button" onClick={read} className={cover}>
                {name}
              </button>
            )}
          </h3>
          <time dateTime={createdAt} className="text-body-md text-text-secondary tabular-nums">
            {timeOf(createdAt)}
          </time>
        </div>
        {big && (
          <p className="text-[28px] leading-tight font-bold tabular-nums lg:text-[32px]">{big}</p>
        )}
        {rest && <p className="text-body-md wrap-anywhere text-text-secondary">{rest}</p>}
      </div>
    </li>
  );
}

function Notifications() {
  const [params] = useSearchParams();
  const page = params.get("page") ?? "1";
  const { data, error, loading, retry } = useLoad(
    () =>
      Promise.all([
        getPage<Notification>(`notifications?pageSize=20&pageNumber=${page}`),
        get<number>("notifications/unread-count"),
      ]),
    [page],
  );
  const { data: movies } = useLoad(() => getAll<Movie>("movies"), []);
  const [failure, setFailure] = useState("");

  async function read(path: string) {
    setFailure("");
    try {
      await send("PATCH", `notifications/${path}`);
      dispatchEvent(new Event("notifications"));
      retry();
    } catch (reason) {
      setFailure((reason as Error).message);
    }
  }

  if (error) return <Problem text={error} retry={retry} />;
  if (!data) return waiting;

  const [{ items, totalPages }, unread] = data;
  const days = [...new Set(items.map(({ createdAt }) => dayOf(createdAt)))];

  return (
    <div
      aria-busy={loading}
      className="flex max-w-[800px] flex-col gap-2xl sm:has-[>button]:-mt-lg"
    >
      {unread > 0 && (
        <button type="button" onClick={() => read("read-all")} className={`${dark} sm:self-start`}>
          Ҳамаро хондашуда кардан
        </button>
      )}
      {failure && (
        <p role="alert" className="text-label-lg text-brand-red">
          {failure}
        </p>
      )}
      {!items.length && (
        <p role="status" className="text-title-lg">
          Огоҳинома нест
        </p>
      )}
      {days.map((day) => (
        <section key={day} className="flex flex-col gap-xl">
          <h2 className="text-headline-md tabular-nums">{day}</h2>
          <ul className="flex flex-col gap-xl">
            {items
              .filter(({ createdAt }) => dayOf(createdAt) === day)
              .map((item) => (
                <Item
                  key={item.id}
                  item={item}
                  movies={movies}
                  read={() => read(`${item.id}/read`)}
                />
              ))}
          </ul>
        </section>
      ))}
      <Pagination total={totalPages} onClick={() => scrollTo(0, 0)} />
    </div>
  );
}

export default function NotificationsPage() {
  const user = useUser();
  if (user === null) return <Navigate to="/login" state={{ from: "/notifications" }} replace />;
  return (
    <main className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col gap-2xl px-lg py-2xl lg:px-2xl lg:py-3xl">
      <h1 className="text-display-lg-mobile lg:text-display-lg">Огоҳиномаҳо</h1>
      {user && <Notifications key={user.id} />}
    </main>
  );
}
