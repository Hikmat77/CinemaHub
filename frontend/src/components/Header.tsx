import { Bell, MapPin, Menu, User, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useMatch, useNavigationType } from "react-router";
import { get } from "../api";
import { useCity } from "../city";
import { useUser } from "../user";
import AccountMenu from "./AccountMenu";
import LoginLink from "./LoginLink";

export const links = [
  { to: "/movies", text: "Филмҳо" },
  { to: "/schedule", text: "Ҷадвал" },
  { to: "/rooms", text: "Ҳамроҳ" },
  { to: "/screenings", text: "Сеанси мардумӣ" },
  { to: "/market", text: "Бозори билет" },
];
export const entries = ["/login", "/register", "/forgot-password"];
export const isHall = (path: string) =>
  /^\/(showtimes\/[^/]+(\/(3d|order))?|bookings\/[^/]+\/payment|tickets\/[^/]+(\/sell)?|controller(\/.*)?|barman(\/.*)?|cashier(\/.*)?|admin(\/.*)?)$/.test(
    path,
  );
const button =
  "inline-flex h-11 items-center rounded-sm border border-border-strong bg-surface-elevated text-label-lg hover:border-text-secondary";

function CitySelect() {
  const { cities, city, choose } = useCity();
  return (
    <label
      className={`${button} relative has-focus-visible:outline-2 has-focus-visible:outline-primary`}
    >
      <MapPin size={18} className="pointer-events-none absolute left-3" aria-hidden />
      <select
        aria-label="Шаҳр"
        className="h-full appearance-none bg-transparent pr-3 pl-9 outline-none *:bg-panel [&::picker-icon]:hidden"
        value={city?.id ?? ""}
        onChange={(event) => choose(event.target.value)}
      >
        {cities?.length ? (
          cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))
        ) : (
          <option value="">Душанбе</option>
        )}
      </select>
    </label>
  );
}

function Account() {
  const user = useUser();
  const { pathname } = useLocation();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    const load = () => get<number>("notifications/unread-count").then(setUnread, () => {});
    load();
    addEventListener("notifications", load);
    return () => removeEventListener("notifications", load);
  }, [user, pathname]);

  if (user === undefined) return <div className={`${button} w-11 lg:w-32`} aria-hidden />;
  if (!user)
    return (
      <LoginLink className={`${button} gap-sm px-lg`}>
        <User size={20} className="hidden lg:block" aria-hidden />
        Даромадан
      </LoginLink>
    );
  return (
    <>
      <Link
        to="/notifications"
        aria-label={`Огоҳиномаҳо: ${unread}`}
        className={`${button} relative w-11 justify-center`}
      >
        <Bell size={20} aria-hidden />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-red px-xs text-label-sm text-on-brand-red tabular-nums">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </Link>
      <AccountMenu
        user={user}
        className={`${button} w-11 justify-center gap-sm lg:w-auto lg:px-lg`}
      />
    </>
  );
}

export default function Header() {
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  const { pathname } = useLocation();
  const type = useNavigationType();
  const film = useMatch("/movies/:id");
  const room = useMatch("/rooms/:code");
  const inner = film || room;

  useEffect(() => {
    if (type !== "POP") scrollTo(0, 0);
  }, [pathname]);

  if (isHall(pathname)) return null;
  if (entries.includes(pathname))
    return (
      <header className="sticky top-0 z-20 border-b border-border bg-background">
        <div className="mx-auto flex h-[71px] max-w-[1280px] items-center justify-between px-lg lg:px-2xl">
          <Link to="/" className="text-title-lg tracking-tight text-brand-red">
            CinemaHub
          </Link>
          <Link to="/" className={`${button} px-lg`}>
            Ба асосӣ
          </Link>
        </div>
      </header>
    );

  return (
    <header
      className={`sticky top-0 z-20 border-b border-border bg-background ${inner ? "hidden lg:block" : ""}`}
    >
      <div className="mx-auto flex h-[71px] max-w-[1280px] items-center justify-between gap-xl px-lg lg:px-2xl">
        <div className="flex items-center gap-2xl">
          <Link to="/" className="text-title-lg tracking-tight text-brand-red">
            CinemaHub
          </Link>
          <nav className="hidden items-center gap-xl lg:flex" aria-label="Асосӣ">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className="border-b-2 border-transparent py-md text-label-lg text-text-secondary hover:text-on-background aria-[current=page]:border-brand-red aria-[current=page]:text-on-background"
              >
                {link.text}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-sm lg:gap-lg">
          <div className="hidden lg:block">
            <CitySelect />
          </div>
          <Account />
          <button
            type="button"
            aria-label="Меню"
            className={`${button} w-11 justify-center lg:hidden`}
            onClick={() => menu.current?.showModal()}
          >
            <Menu size={20} />
          </button>
        </div>
      </div>

      <dialog
        ref={menu}
        aria-label="Меню"
        className="h-dvh max-h-none w-full max-w-none bg-background text-on-background lg:hidden"
      >
        <div className="flex h-[72px] items-center justify-between border-b border-border px-lg">
          <CitySelect />
          <button
            type="button"
            aria-label="Пӯшидан"
            className={`${button} w-11 justify-center`}
            onClick={close}
          >
            <X size={20} />
          </button>
        </div>
        <nav className="flex flex-col px-lg" aria-label="Асосӣ">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={close}
              className="border-b border-border py-lg text-title-lg aria-[current=page]:text-brand-red"
            >
              {link.text}
            </NavLink>
          ))}
        </nav>
      </dialog>
    </header>
  );
}
