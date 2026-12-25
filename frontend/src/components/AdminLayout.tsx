import {
  Armchair,
  Banknote,
  Building2,
  CalendarDays,
  ChartColumn,
  ChartNoAxesCombined,
  Clapperboard,
  ClipboardList,
  Clock,
  ConciergeBell,
  CreditCard,
  Film,
  History,
  Percent,
  Popcorn,
  ShoppingCart,
  Undo2,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, Navigate, NavLink, Outlet, useLocation } from "react-router";
import { white } from "../styles";
import { canSell, canServe, isAdmin, isManager, useUser } from "../user";
import AccountMenu from "./AccountMenu";

type Item = { to: string; text: string; Icon: LucideIcon; role?: string; manager?: boolean };

const links: Item[] = [
  { to: "/admin", text: "Омор", Icon: ChartColumn },
  { to: "/admin/reports", text: "Ҳисоботҳо", Icon: ChartNoAxesCombined },
  { to: "/admin/movies", text: "Филмҳо", Icon: Film },
  { to: "/admin/showtimes", text: "Сеансҳо", Icon: Clock },
  { to: "/admin/screenings", text: "Сеанси мардумӣ", Icon: Clapperboard, manager: true },
  { to: "/admin/halls", text: "Залҳо", Icon: Armchair },
  { to: "/admin/prices", text: "Нархҳо", Icon: Percent, manager: true },
  { to: "/admin/products", text: "Маҳсулот", Icon: Popcorn, manager: true },
  { to: "/admin/payments", text: "Пардохтҳо", Icon: CreditCard },
  { to: "/admin/users", text: "Корбарон", Icon: Users },
  { to: "/admin/shifts", text: "Сменаҳо", Icon: CalendarDays, manager: true },
  { to: "/admin/cinemas", text: "Кинотеатрҳо", Icon: Building2 },
  { to: "/admin/journal", text: "Журнал", Icon: History, role: "SuperAdmin" },
];

const deskLinks: Item[] = [
  { to: "/cashier", text: "Касса", Icon: Banknote },
  { to: "/cashier/bookings", text: "Бронҳо", Icon: ClipboardList },
  { to: "/cashier/return", text: "Баргардонидан", Icon: Undo2 },
  { to: "/cashier/shifts", text: "Сменаҳо", Icon: CalendarDays, role: "Cashier" },
];

const barLinks: Item[] = [
  { to: "/barman", text: "Фармоишҳо", Icon: ConciergeBell },
  { to: "/barman/sale", text: "Фурӯш", Icon: ShoppingCart },
  { to: "/barman/shifts", text: "Сменаҳо", Icon: CalendarDays, role: "BarEmployee" },
];

const places = {
  admin: {
    name: "Идоракунӣ",
    links,
    allowed: isManager,
    row: "gap-xl",
  },
  desk: {
    name: "Касса",
    links: deskLinks,
    allowed: canSell,
    row: "justify-between gap-xs max-[22.5rem]:*:text-label-sm min-[30rem]:justify-start min-[30rem]:gap-xl",
  },
  bar: {
    name: "Бар",
    links: barLinks,
    allowed: canServe,
    row: "gap-xl",
  },
};

export default function AdminLayout({ place }: { place: keyof typeof places }) {
  const { name, links, allowed, row } = places[place];
  const user = useUser();
  const { pathname } = useLocation();
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    document.fonts.ready.then(() => {
      const link = nav.current?.querySelector<HTMLElement>("[aria-current=page]");
      if (link) nav.current!.scrollLeft = link.offsetLeft - nav.current!.offsetLeft - 48;
    });
  }, [user, pathname]);

  if (user === undefined) return null;
  if (!user) return <Navigate to="/login" state={{ from: pathname }} replace />;
  if (!allowed(user))
    return (
      <main className="mx-auto flex min-h-svh max-w-[560px] flex-col items-start justify-center gap-xl p-lg">
        <h1 className="text-headline-lg">Ин саҳифа барои шумо кушода нест</h1>
        <Link to="/" className={white}>
          Ба саҳифаи асосӣ
        </Link>
      </main>
    );

  const limited = place === "admin" && !isAdmin(user);
  const items = links.filter(({ role, manager }) =>
    limited ? manager : !role || user.roles.includes(role),
  );
  if (limited && !items.some(({ to }) => to === pathname))
    return <Navigate to={items[0].to} replace />;

  return (
    <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] print:block">
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-x-lg border-b border-border bg-background px-lg pt-md lg:h-svh lg:flex-col lg:flex-nowrap lg:items-stretch lg:gap-xl lg:border-r lg:border-b-0 lg:p-xl print:hidden">
        <Link to="/" className="text-title-lg tracking-tight text-brand-red lg:px-md">
          CinemaHub
        </Link>
        <nav
          ref={nav}
          aria-label={name}
          className={`order-last flex w-full ${row} overflow-x-auto lg:order-none lg:min-h-0 lg:grow lg:flex-col lg:justify-start lg:gap-xs`}
        >
          {items.map(({ to, text, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === links[0].to}
              className="flex h-12 shrink-0 items-center gap-md border-b-2 border-transparent text-label-lg text-text-secondary hover:text-primary max-lg:aria-[current=page]:border-brand-red aria-[current=page]:text-primary lg:min-h-8 lg:shrink lg:rounded-sm lg:border-0 lg:px-md lg:aria-[current=page]:bg-surface-elevated"
            >
              <Icon size={20} aria-hidden className="hidden lg:block" />
              {text}
            </NavLink>
          ))}
        </nav>
        <AccountMenu
          user={user}
          className="inline-flex h-11 min-w-11 items-center justify-center gap-sm rounded-sm border border-border-strong bg-surface-elevated text-label-lg hover:border-text-secondary"
        />
      </header>
      <Outlet />
    </div>
  );
}
