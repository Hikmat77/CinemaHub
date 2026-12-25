import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { get, send, type Room, type RoomSummary } from "../api";
import LoginLink from "../components/LoginLink";
import Problem from "../components/Problem";
import { useLoad } from "../load";
import { dark, field, white } from "../styles";
import { useUser } from "../user";

const statuses = { Voting: "Овоздиҳӣ", Booking: "Интихоби ҷой", Closed: "Баста" };
const steps = [
  ["Хона созед", "Ном гузоред ва пайвандро ба дӯстон фиристед."],
  ["Овоз диҳед", "Ҳар кас сеанс пешниҳод мекунад ва як овоз медиҳад."],
  ["Ҷой гиред", "Сеанси ғолиб интихоб мешавад, ҳар кас билети худро мегирад."],
];

function Start() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function create(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const room = await send<Room>("POST", "rooms", { name });
      navigate(`/rooms/${room.code}`);
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  function enter(event: FormEvent) {
    event.preventDefault();
    if (code.trim()) navigate(`/rooms/${encodeURIComponent(code.trim().toUpperCase())}`);
  }

  return (
    <div className="flex w-full max-w-[480px] flex-col gap-xl">
      <form onSubmit={create} className="flex flex-col gap-sm">
        <label htmlFor="room-name" className="text-label-lg">
          Номи хонаи нав
        </label>
        <div className="flex flex-col gap-sm sm:flex-row">
          <input
            id="room-name"
            value={name}
            maxLength={150}
            autoComplete="off"
            placeholder="Масалан, Ҷумъаи кино"
            onChange={(event) => setName(event.target.value)}
            className={field}
          />
          <button type="submit" disabled={busy} className={`${white} shrink-0`}>
            Сохтани хона
          </button>
        </div>
        {error && (
          <p role="alert" className="text-label-lg text-brand-red">
            {error}
          </p>
        )}
      </form>
      <form onSubmit={enter} className="flex flex-col gap-sm">
        <label htmlFor="room-code" className="text-label-lg">
          Ё коди хонаи дӯстатон
        </label>
        <div className="flex gap-sm">
          <input
            id="room-code"
            value={code}
            maxLength={10}
            autoComplete="off"
            autoCapitalize="characters"
            onChange={(event) => setCode(event.target.value)}
            className={`${field} uppercase`}
          />
          <button type="submit" className={`${dark} shrink-0`}>
            Даромадан
          </button>
        </div>
      </form>
    </div>
  );
}

function RoomCard({ room }: { room: RoomSummary }) {
  const { code, name, status, membersCount } = room;
  return (
    <Link
      to={`/rooms/${code}`}
      className={`flex h-full flex-col gap-lg rounded-md border border-border bg-panel p-lg hover:border-primary lg:p-xl ${status === "Closed" ? "text-text-secondary" : ""}`}
    >
      <span className="flex items-center justify-between gap-md text-label-lg">
        <span className={status === "Closed" ? "" : "text-brand-red"}>{statuses[status]}</span>
        <span className="tracking-[2px] text-text-secondary">{code}</span>
      </span>
      <span className="line-clamp-2 grow text-title-lg wrap-anywhere">{name}</span>
      <span className="text-label-lg text-text-secondary tabular-nums">{membersCount} нафар</span>
    </Link>
  );
}

function MyRooms() {
  const { data, error, retry } = useLoad(() => get<RoomSummary[]>("rooms/my"), []);
  if (error) return <Problem text={error} retry={retry} />;
  if (!data)
    return (
      <div
        role="status"
        aria-label="Бор мешавад"
        className="h-44 animate-pulse rounded-md bg-panel"
      />
    );
  if (!data.length) return <Steps />;
  const closed = ({ status }: RoomSummary) => Number(status === "Closed");
  return (
    <section className="flex flex-col gap-lg">
      <h2 className="text-title-lg lg:text-headline-md">Хонаҳои ман</h2>
      <ul className="grid gap-lg md:grid-cols-2 lg:grid-cols-3 lg:gap-xl">
        {[...data]
          .sort((a, b) => closed(a) - closed(b))
          .map((room) => (
            <li key={room.id}>
              <RoomCard room={room} />
            </li>
          ))}
      </ul>
    </section>
  );
}

function Steps() {
  return (
    <section className="flex flex-col gap-lg">
      <h2 className="text-title-lg lg:text-headline-md">Ин чӣ тавр кор мекунад</h2>
      <ol className="grid gap-xl md:grid-cols-3">
        {steps.map(([title, text], index) => (
          <li key={title} className="flex gap-lg border-t border-border-strong pt-lg">
            <span aria-hidden className="text-display-lg text-brand-red tabular-nums">
              {index + 1}
            </span>
            <div className="flex flex-col gap-xs">
              <h3 className="text-title-md">{title}</h3>
              <p className="text-body-md text-text-secondary">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function RoomsPage() {
  const user = useUser();
  return (
    <main className="relative isolate overflow-x-clip">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[640px]">
        <img
          src="/films/la-la-land-banner.jpg"
          alt=""
          className="size-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-linear-to-b from-background/40 via-background/40 to-background" />
        <div className="absolute inset-0 bg-linear-to-r from-background/80 to-transparent" />
      </div>
      <div className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col gap-3xl px-lg py-2xl lg:px-2xl lg:py-4xl">
        <section className="flex flex-col gap-xl lg:gap-2xl">
          <div className="flex flex-col gap-sm">
            <h1 className="text-display-lg-mobile lg:text-display-lg">Ҳамроҳ ба кино</h1>
            <p className="max-w-[480px] text-body-lg">
              Хона созед, дӯстонро даъват кунед ва филмро якҷоя интихоб кунед.
            </p>
          </div>
          {user ? (
            <Start />
          ) : (
            user === null && (
              <LoginLink className={`${white} self-start`}>Даромадан ва сохтани хона</LoginLink>
            )
          )}
        </section>
        {user ? <MyRooms key={user.id} /> : user === null && <Steps />}
      </div>
    </main>
  );
}
