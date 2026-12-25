import { Link, Navigate, useSearchParams } from "react-router";
import { get, type Ticket } from "../api";
import Problem from "../components/Problem";
import TicketCard, { isOver } from "../components/TicketCard";
import { useLoad } from "../load";
import { white } from "../styles";
import { useUser } from "../user";

const tabs = [
  {
    value: "active",
    name: "Фаъол",
    empty: "Ҳоло билет надоред",
    has: (ticket: Ticket) =>
      (ticket.status === "Active" || ticket.status === "Listed") && !isOver(ticket),
  },
  {
    value: "used",
    name: "Истифодашуда",
    empty: "Билети истифодашуда надоред",
    has: (ticket: Ticket) => ticket.status === "Used" || isOver(ticket),
  },
  {
    value: "cancelled",
    name: "Бекоршуда",
    empty: "Билети бекоршуда надоред",
    has: (ticket: Ticket) => ticket.status === "Cancelled",
  },
];

function Tickets({ tab }: { tab: (typeof tabs)[number] }) {
  const { data, error, retry } = useLoad(() => get<Ticket[]>("tickets/my"), []);
  if (error) return <Problem text={error} retry={retry} />;
  if (!data)
    return (
      <div
        role="status"
        aria-label="Бор мешавад"
        className="h-[168px] animate-pulse rounded-md bg-panel"
      />
    );

  const order = tab.value === "active" ? 1 : -1;
  const tickets = data
    .filter(tab.has)
    .sort(
      (a, b) =>
        order * (Date.parse(a.startsAt) - Date.parse(b.startsAt)) ||
        a.row - b.row ||
        a.number - b.number,
    );
  if (!tickets.length)
    return (
      <div className="flex flex-col items-start gap-lg">
        <p className="text-title-lg">{tab.empty}</p>
        {tab.value === "active" && (
          <>
            <p className="-mt-sm text-body-lg text-text-secondary">
              Филм интихоб кунед ва ҷойи дилхоҳатонро банд намоед.
            </p>
            <Link to="/movies" className={white}>
              Ба филмҳо
            </Link>
          </>
        )}
      </div>
    );
  return (
    <ul className="grid gap-md lg:grid-cols-2 lg:gap-xl">
      {tickets.map((ticket) => (
        <li key={ticket.id} className="min-w-0">
          <TicketCard ticket={ticket} linked />
        </li>
      ))}
    </ul>
  );
}

export default function TicketsPage() {
  const user = useUser();
  const [params] = useSearchParams();
  const tab = tabs.find(({ value }) => value === params.get("tab")) ?? tabs[0];

  if (user === null) return <Navigate to="/login" state={{ from: "/tickets" }} replace />;
  return (
    <main className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col gap-xl px-lg py-2xl lg:gap-2xl lg:px-2xl lg:py-3xl">
      <div className="flex flex-col gap-lg">
        <h1 className="text-display-lg-mobile lg:text-display-lg">Билетҳои ман</h1>
        <nav aria-label="Ҳолати билет" className="flex gap-lg border-b border-border sm:gap-xl">
          {tabs.map(({ value, name }) => (
            <Link
              key={value}
              to={value === "active" ? "/tickets" : `?tab=${value}`}
              replace
              preventScrollReset
              aria-current={value === tab.value ? "page" : undefined}
              className="-mb-px flex h-11 items-center border-b-2 border-transparent text-label-lg text-text-secondary hover:text-on-background aria-[current=page]:border-brand-red aria-[current=page]:text-primary"
            >
              {name}
            </Link>
          ))}
        </nav>
      </div>
      {user && <Tickets key={user.id} tab={tab} />}
    </main>
  );
}
