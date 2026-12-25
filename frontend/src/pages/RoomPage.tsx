import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { get, getAll, send, type Movie, type Room, type RoomOption, type Showtime } from "../api";
import BackHeader from "../components/BackHeader";
import Booked from "../components/Booked";
import Confirm from "../components/Confirm";
import LoginLink from "../components/LoginLink";
import OptionPicker from "../components/OptionPicker";
import Problem from "../components/Problem";
import { Backdrop } from "../components/Stage";
import Voting from "../components/Voting";
import { useLoad } from "../load";
import { dark, white } from "../styles";
import { useUser, type User } from "../user";

type Question = { text: string; yes: string; run: () => void };

function Invite({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-lg">
      <p className="flex flex-col">
        <span className="text-label-sm text-text-secondary">Коди хона</span>
        <span className="text-headline-lg tracking-[4px]">{code}</span>
      </p>
      <button
        type="button"
        onClick={() =>
          navigator.clipboard?.writeText(location.href).then(
            () => setCopied(true),
            () => {},
          )
        }
        className={dark}
      >
        {copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
        <span aria-live="polite">{copied ? "Нусха гирифта шуд" : "Нусхаи пайванд"}</span>
      </button>
    </div>
  );
}

function Credits({ room, me }: { room: Room; me: number }) {
  const { members } = room;
  const waiting = members.filter(({ hasVoted }) => !hasVoted).length;
  return (
    <section className="flex flex-col items-center gap-md text-center">
      <h2 className="text-label-lg">Дар нақшҳо</h2>
      <ul className="flex flex-wrap justify-center gap-x-md text-display-lg-mobile lg:gap-x-lg lg:text-display-lg">
        {members.map(({ userId, fullName, hasVoted }, index) => (
          <li key={userId} className="flex min-w-0 gap-x-md lg:gap-x-lg">
            <span
              className={`min-w-0 wrap-anywhere transition-opacity duration-700 ${hasVoted ? "" : "opacity-50"}`}
            >
              {userId === me ? "Шумо" : fullName.split(" ")[0]}
              <span className="sr-only">{hasVoted ? ", овоз дод" : ", ҳоло овоз надод"}</span>
            </span>
            {index < members.length - 1 && (
              <span aria-hidden className="text-brand-red">
                ·
              </span>
            )}
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="text-body-md tabular-nums">
        {waiting
          ? `${members.length - waiting} овоз доданд, ${waiting} нафарро интизорем`
          : "Ҳама овоз доданд"}
      </p>
    </section>
  );
}

function RoomView({ code, user }: { code: string; user: User }) {
  const path = `rooms/${encodeURIComponent(code)}`;
  const navigate = useNavigate();
  const first = useLoad<Room | "stranger">(
    () =>
      get<Room>(path).catch((reason: Error & { status?: number }) => {
        if (reason.status === 403) return "stranger";
        throw reason;
      }),
    [],
  );
  const [fresh, setFresh] = useState<Room>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [picking, setPicking] = useState(false);
  const [question, setQuestion] = useState<Question>();
  const changes = useRef(0);

  const known = fresh ?? first.data;
  const room = known && known !== "stranger" ? known : undefined;
  const ids = room?.options.map(({ showtimeId }) => showtimeId).join() ?? "";
  const movies = useLoad(() => getAll<Movie>("movies"), []).data ?? [];
  const showtimes =
    useLoad(
      () =>
        Promise.all(
          ids
            .split(",")
            .filter(Boolean)
            .map((id) => get<Showtime>(`showtimes/${id}`)),
        ),
      [ids],
    ).data ?? [];

  const live = room && room.status !== "Closed";
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      const before = changes.current;
      get<Room>(path).then(
        (next) => before === changes.current && setFresh(next),
        () => {},
      );
    }, 5000);
    return () => clearInterval(timer);
  }, [live]);

  async function change(method: string, action: string, body?: object) {
    changes.current++;
    setBusy(true);
    setError("");
    try {
      setFresh(await send<Room>(method, `${path}/${action}`, body));
    } catch (reason) {
      setError((reason as Error).message);
    }
    changes.current++;
    setBusy(false);
  }

  async function leave() {
    setBusy(true);
    setError("");
    try {
      await send<boolean>("DELETE", `${path}/leave`);
      navigate("/rooms", { replace: true });
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  const alert = error && (
    <p role="alert" className="text-label-lg text-brand-red">
      {error}
    </p>
  );

  if (first.error) return <Problem text={first.error} retry={first.retry} />;
  if (!known)
    return (
      <div
        role="status"
        aria-label="Бор мешавад"
        className="h-[480px] animate-pulse rounded-md bg-panel"
      />
    );
  if (!room)
    return (
      <section className="flex grow flex-col items-center justify-center gap-xl text-center">
        <div className="flex flex-col gap-sm">
          <h1 className="text-display-lg-mobile lg:text-headline-lg">
            Шуморо ба кино даъват карданд
          </h1>
          <p className="text-body-lg text-text-secondary">
            Коди хона: <span className="text-primary">{code}</span>
          </p>
        </div>
        {alert}
        <button
          type="button"
          disabled={busy}
          onClick={() => change("POST", "join")}
          className={white}
        >
          Ба хона даромадан
        </button>
      </section>
    );

  const { name, status, members, options, selectedShowtimeId } = room;
  const owner = room.ownerId === user.id;
  const isOpen = ({ showtimeId, startsAt }: RoomOption) =>
    Date.parse(startsAt) > Date.now() &&
    showtimes.find(({ id }) => id === showtimeId)?.status !== "Cancelled";
  const leader = options
    .filter(isOpen)
    .reduce<RoomOption | undefined>(
      (best, option) => (!best || option.votes > best.votes ? option : best),
      undefined,
    );
  const selected = options.find(({ showtimeId }) => showtimeId === selectedShowtimeId);
  const films = movies.filter(({ title }) =>
    options.some(({ movieTitle }) => movieTitle === title),
  );
  const main = selected ?? leader;

  return (
    <>
      <Backdrop films={films} active={films.findIndex(({ title }) => title === main?.movieTitle)} />
      <header className="flex flex-wrap items-end justify-between gap-xl">
        <div className="flex flex-col gap-xs">
          <p className="text-label-lg text-text-secondary">
            {status === "Closed"
              ? "Хона баста аст"
              : selected
                ? "Ҳар кас ҷойи худро мегирад"
                : `Соҳиби хона: ${members.find(({ isOwner }) => isOwner)?.fullName}`}
          </p>
          <h1 className="text-display-lg-mobile wrap-anywhere lg:text-display-lg">{name}</h1>
        </div>
        {status !== "Closed" && <Invite code={room.code} />}
      </header>

      {selected ? (
        <Booked
          room={room}
          option={selected}
          showtime={showtimes.find(({ id }) => id === selected.showtimeId)}
          open={isOpen(selected)}
          userId={user.id}
        />
      ) : (
        <>
          <Credits room={room} me={user.id} />
          <Voting
            room={room}
            movies={movies}
            showtimes={showtimes}
            leader={leader}
            isOpen={isOpen}
            owner={owner}
            vote={({ id }) => !busy && change("POST", "vote", { optionId: id })}
            remove={({ id, movieTitle }) =>
              setQuestion({
                text: `«${movieTitle}»-ро аз рӯйхат нест мекунед?`,
                yes: "Ҳа, нест кардан",
                run: () => change("DELETE", `options/${id}`),
              })
            }
            add={() => {
              setError("");
              setPicking(true);
            }}
          />
        </>
      )}

      {!picking && alert}
      <div className="flex flex-wrap gap-md empty:hidden">
        {owner && status === "Voting" && leader && (
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              setQuestion({
                text: `Овоздиҳиро тамом мекунед? Ҳоло «${leader.movieTitle}» пеш аст.`,
                yes: "Ҳа, тамом кардан",
                run: () => change("POST", "finish-voting"),
              })
            }
            className={white}
          >
            Овоздиҳиро тамом кардан
          </button>
        )}
        {owner && status !== "Closed" && (
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              setQuestion({
                text: "Хонаро мепӯшед? Онро боз кушодан намешавад.",
                yes: "Ҳа, пӯшидан",
                run: () => change("PATCH", "close"),
              })
            }
            className={dark}
          >
            Хонаро пӯшидан
          </button>
        )}
        {!owner && (
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              setQuestion({
                text: "Аз хона мебароед? Овози шумо нест мешавад.",
                yes: "Ҳа, баромадан",
                run: leave,
              })
            }
            className={dark}
          >
            Аз хона баромадан
          </button>
        )}
      </div>

      {picking && (
        <OptionPicker
          movies={movies}
          taken={options.map(({ showtimeId }) => showtimeId)}
          busy={busy}
          error={error}
          add={(showtimeId) => change("POST", "options", { showtimeId })}
          close={() => setPicking(false)}
        />
      )}
      {question && <Confirm {...question} close={() => setQuestion(undefined)} />}
    </>
  );
}

export default function RoomPage() {
  const code = (useParams().code ?? "").trim().toUpperCase();
  const user = useUser();
  return (
    <>
      <BackHeader title="Ҳамроҳ" to="/rooms" />
      <main className="relative isolate overflow-x-clip">
        <div className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col gap-2xl px-lg py-xl lg:px-2xl lg:py-2xl">
          {user ? (
            <RoomView key={`${code} ${user.id}`} code={code} user={user} />
          ) : (
            user === null && (
              <section className="flex grow flex-col items-center justify-center gap-xl text-center">
                <h1 className="text-display-lg-mobile lg:text-headline-lg">
                  Шуморо ба хонаи {code} даъват карданд
                </h1>
                <LoginLink className={white}>Даромадан</LoginLink>
              </section>
            )
          )}
        </div>
      </main>
    </>
  );
}
