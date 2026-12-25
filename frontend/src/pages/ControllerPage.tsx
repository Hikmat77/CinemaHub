import { CalendarDays, CircleCheck, CircleX, ScanQrCode } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router";
import { get, send, type Cinema, type Ticket } from "../api";
import AccountMenu from "../components/AccountMenu";
import Scanner from "../components/Scanner";
import { useLoad } from "../load";
import { field, white } from "../styles";
import { dayOf, timeOf } from "../time";
import { canCheck, useUser, type User } from "../user";
import ShiftsPage from "./ShiftsPage";

type Result = { ticket: Ticket } | { reason: string; code: string };
const refusals = [400, 403, 404, 409];

const format = (text: string) =>
  (text.toUpperCase().match(/[A-Z0-9]/g) ?? [])
    .join("")
    .replace(/.{4}(?=.)/g, "$&-")
    .slice(0, 21);

function Verdict({ result, next }: { result: Result; next: () => void }) {
  const allowed = "ticket" in result;
  const Icon = allowed ? CircleCheck : CircleX;
  return (
    <section
      className={`fixed inset-0 z-30 overflow-y-auto ${allowed ? "bg-turquoise text-on-turquoise" : "bg-brand-red text-primary"}`}
    >
      <div className="mx-auto flex min-h-full max-w-[560px] flex-col gap-xl p-xl">
        <div role="alert" className="my-auto flex flex-col gap-lg">
          <Icon aria-hidden className="size-32 shrink-0" strokeWidth={2} />
          {allowed ? (
            <>
              <p className="text-headline-lg">Марҳамат, дароед</p>
              <p className="text-display-lg tabular-nums">
                {result.ticket.hallName}
                <br />
                Қатор {result.ticket.row}, ҷой {result.ticket.number}
              </p>
              <p className="text-title-lg wrap-anywhere tabular-nums">
                {result.ticket.movieTitle}
                <br />
                {dayOf(result.ticket.startsAt)}, {timeOf(result.ticket.startsAt)}
              </p>
            </>
          ) : (
            <>
              <p className="text-display-lg wrap-anywhere">{result.reason}</p>
              <p className="text-title-lg wrap-anywhere">{result.code}</p>
            </>
          )}
        </div>
        <button
          type="button"
          autoFocus
          onClick={next}
          className="h-16 shrink-0 rounded-md bg-on-primary text-title-lg text-primary hover:opacity-90 focus-visible:outline-on-primary"
        >
          Билети навбатӣ
        </button>
      </div>
    </section>
  );
}

const topButton =
  "inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-sm rounded-sm border border-border-strong bg-surface-elevated text-label-lg hover:border-text-secondary lg:px-lg";

function Top({ user, shifts }: { user: User; shifts?: boolean }) {
  const { data: cinema } = useLoad(
    async () => (user.cinemaId ? get<Cinema>(`cinemas/${user.cinemaId}`) : null),
    [user.cinemaId],
  );
  const name = shifts ? "Санҷиши билет" : "Сменаҳо";
  const Icon = shifts ? ScanQrCode : CalendarDays;
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex h-[71px] max-w-[560px] items-center justify-between gap-md px-lg">
        <div className="min-w-0">
          <p className="truncate text-title-md text-brand-red">
            <span className="max-[359px]:hidden">CinemaHub </span>Контролёр
          </p>
          {cinema && <p className="truncate text-label-sm text-text-secondary">{cinema.name}</p>}
        </div>
        <div className="flex shrink-0 gap-sm">
          {user.roles.includes("Controller") && (
            <Link
              to={shifts ? "/controller" : "/controller/shifts"}
              aria-label={name}
              className={topButton}
            >
              <Icon size={20} aria-hidden />
              <span className="hidden lg:block">{name}</span>
            </Link>
          )}
          <AccountMenu user={user} className={topButton} />
        </div>
      </div>
    </header>
  );
}

function Check({ user }: { user: User }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [result, setResult] = useState<Result>();
  const locked = useRef(false);

  async function check(text: string) {
    if (locked.current) return;
    const clean = format(text);
    setCode(clean);
    if (!clean) return setFailure("Коди билетро нависед");
    locked.current = true;
    setBusy(true);
    setFailure("");
    try {
      setResult({ ticket: await send<Ticket>("POST", "tickets/check", { code: clean }) });
    } catch (reason) {
      const { message, status } = reason as Error & { status?: number };
      if (refusals.includes(status!)) setResult({ reason: message, code: clean });
      else {
        setFailure(message);
        locked.current = false;
      }
    }
    setBusy(false);
  }

  function next() {
    locked.current = false;
    setResult(undefined);
    setCode("");
  }

  return (
    <>
      <div inert={!!result}>
        <Top user={user} />
        <main className="mx-auto flex max-w-[560px] flex-col gap-lg p-lg">
          <h1 className="text-headline-md">Санҷиши билет</h1>
          <Scanner scan={check} />
          <form
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              check(code);
            }}
            className="flex flex-col gap-sm"
          >
            <label htmlFor="code" className="text-label-lg">
              Коди билет
            </label>
            <div className="flex gap-sm">
              <input
                id="code"
                value={code}
                maxLength={20}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                enterKeyHint="go"
                placeholder="7K2M-PX4R-9BTD"
                aria-invalid={!!failure}
                aria-describedby="code-error"
                onChange={(event) => {
                  setCode(event.target.value);
                  setFailure("");
                }}
                className={`${field} min-w-0 uppercase`}
              />
              <button disabled={busy} className={`${white} shrink-0 px-lg!`}>
                Санҷидан
              </button>
            </div>
            <p id="code-error" role="alert" className="text-label-lg text-brand-red empty:hidden">
              {failure}
            </p>
          </form>
        </main>
      </div>
      {result && <Verdict result={result} next={next} />}
    </>
  );
}

export default function ControllerPage({ shifts }: { shifts?: boolean }) {
  const user = useUser();
  if (user === undefined) return null;
  if (!user)
    return (
      <Navigate
        to="/login"
        state={{ from: shifts ? "/controller/shifts" : "/controller" }}
        replace
      />
    );
  if (canCheck(user) && shifts)
    return (
      <>
        <Top user={user} shifts />
        <div className="mx-auto max-w-[560px] lg:max-w-[624px]">
          <ShiftsPage role="Controller" home="/controller" />
        </div>
      </>
    );
  if (canCheck(user)) return <Check user={user} />;
  return (
    <main className="mx-auto flex min-h-svh max-w-[560px] flex-col items-start justify-center gap-xl p-lg">
      <h1 className="text-headline-lg">Ин саҳифа барои шумо кушода нест</h1>
      <Link to="/" className={white}>
        Ба саҳифаи асосӣ
      </Link>
    </main>
  );
}
