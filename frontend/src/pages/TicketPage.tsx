import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { get, send, serverNow, type Listing, type Ticket } from "../api";
import BackHeader from "../components/BackHeader";
import Confirm from "../components/Confirm";
import Problem from "../components/Problem";
import SellTicket from "../components/SellTicket";
import { isOver, stateOf } from "../components/TicketCard";
import TicketPaper, { money } from "../components/TicketPaper";
import { useLoad } from "../load";
import { dark, white } from "../styles";
import { dateOfMoment, timeOf } from "../time";
import { useUser } from "../user";

const hour = 3_600_000;
function Code({ ticket }: { ticket: Ticket }) {
  const { id, code, startsAt } = ticket;
  const { works } = stateOf(ticket);
  return (
    <>
      <QRCodeSVG
        value={code}
        size={280}
        marginSize={4}
        title={`QR ${code}`}
        className={`h-auto max-w-full ${works ? "" : "opacity-20"}`}
      />
      <p className="text-title-lg">{code}</p>
      <p className="text-body-md tabular-nums">Рақами билет № {id}</p>
      {works && (
        <p className="mt-sm max-w-[280px] text-body-md">
          Даромад 60 дақиқа пеш аз сеанс кушода мешавад, соати{" "}
          {timeOf(new Date(Date.parse(startsAt) - hour).toISOString())}
        </p>
      )}
    </>
  );
}

async function findListing(ticketId: number) {
  const listings = await get<Listing[]>("ticketmarket/my");
  return listings.find((item) => item.ticketId === ticketId && item.status === "Open");
}

function Actions({ ticket, reload }: { ticket: Ticket; reload: () => void }) {
  const { id, status, pricePaid, usedAt } = ticket;
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [returned, setReturned] = useState(false);
  const left = Date.parse(ticket.startsAt) - serverNow();
  const { data: listing } = useLoad(
    async () => (status === "Listed" ? findListing(id) : undefined),
    [id, status],
  );

  async function act(run: () => Promise<unknown>) {
    setBusy(true);
    setFailure("");
    try {
      await run();
    } catch (reason) {
      setFailure((reason as Error).message);
    }
    setBusy(false);
    reload();
  }

  const giveBack = () =>
    act(async () => {
      await send("POST", `tickets/${id}/return`);
      setReturned(true);
    });
  const withdraw = () =>
    act(async () => {
      const open = await findListing(id);
      if (open) await send("DELETE", `ticketmarket/${open.id}`);
    });

  let note = "";
  if (returned) note = `Билет баргашт, ${money(pricePaid)} ба шумо бармегардад.`;
  else if (status === "Cancelled") note = "Билет бекор шудааст, бо он даромадан намешавад.";
  else if (status === "Used")
    note = `Билет истифода шудааст${usedAt ? `: ${dateOfMoment(usedAt)}, ${timeOf(usedAt)}` : ""}.`;
  else if (isOver(ticket)) note = "Сеанс гузашт, билет дигар кор намекунад.";
  else if (status === "Listed")
    note = `Билет ${listing ? `бо нархи ${money(listing.price)} ` : ""}дар бозор аст. То эълонро бекор накунед, бо он даромадан намешавад.`;
  else if (left <= hour / 2) note = "Фурӯхтан ва баргардонидан дигар мумкин нест.";
  else if (left < 2 * hour) note = "Билетро то 2 соат пеш аз сеанс баргардонидан мумкин буд.";
  else note = "Баргардонидан то 2 соат, фурӯхтан то 30 дақиқа пеш аз сеанс мумкин.";

  return (
    <div className="flex flex-col gap-md">
      {status === "Active" && left > 0 && (
        <div className="flex gap-sm *:flex-1 sm:*:flex-none">
          {left > hour / 2 ? (
            <Link to={`/tickets/${id}/sell`} state={{ inside: true }} className={white}>
              Фурӯхтан
            </Link>
          ) : (
            <button type="button" disabled className={white}>
              Фурӯхтан
            </button>
          )}
          <button
            type="button"
            disabled={busy || left < 2 * hour}
            onClick={() => setAsking(true)}
            className={dark}
          >
            Баргардонидан
          </button>
        </div>
      )}
      {status === "Listed" && !isOver(ticket) && (
        <button
          type="button"
          disabled={busy}
          onClick={withdraw}
          className={`${white} sm:self-start`}
        >
          Эълонро бекор кардан
        </button>
      )}
      {failure && (
        <p role="alert" className="text-label-lg text-brand-red">
          {failure}
        </p>
      )}
      <p role="status" className="text-body-md text-text-secondary tabular-nums">
        {note}
      </p>
      {asking && (
        <Confirm
          text="Билетро баргардонед?"
          note={`${money(pricePaid)} бармегардад. Ҷой озод мешавад ва билет дигар кор намекунад.`}
          yes="Баргардонидан"
          run={giveBack}
          close={() => setAsking(false)}
        />
      )}
    </div>
  );
}

export default function TicketPage({ selling }: { selling?: boolean }) {
  const { id } = useParams();
  const user = useUser();
  const { data, error, retry } = useLoad(
    () => get<Ticket>(`tickets/${id}`),
    [id, user?.id, selling],
  );
  const ticket = String(data?.id) === id ? data : null;
  const state = ticket && stateOf(ticket);
  const sellable =
    ticket?.status === "Active" && Date.parse(ticket.startsAt) - serverNow() > hour / 2;

  if (user === null) return <Navigate to="/login" state={{ from: `/tickets/${id}` }} replace />;
  if (selling && ticket && !sellable) return <Navigate to={`/tickets/${id}`} replace />;
  return (
    <>
      <BackHeader
        title={selling ? "Ба бозор гузоштани билет" : "Билети электронӣ"}
        to={selling ? `/tickets/${id}` : "/tickets"}
      >
        <span className={`shrink-0 text-label-lg ${state?.color || "text-text-secondary"}`}>
          {!selling && state?.name}
        </span>
      </BackHeader>
      <main className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[960px] flex-col gap-xl p-lg lg:px-2xl lg:py-2xl">
        {ticket && selling ? (
          <SellTicket ticket={ticket} />
        ) : ticket ? (
          <>
            <TicketPaper ticket={ticket}>
              <Code ticket={ticket} />
            </TicketPaper>
            <Actions ticket={ticket} reload={retry} />
          </>
        ) : error ? (
          <Problem text={error} retry={retry} />
        ) : (
          <div
            role="status"
            aria-label="Бор мешавад"
            className="h-[480px] animate-pulse rounded-md bg-panel"
          />
        )}
      </main>
    </>
  );
}
