import { CircleCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { send, type Ticket } from "../api";
import Confirm from "../components/Confirm";
import { money } from "../components/TicketPaper";
import { field, white } from "../styles";
import { dateOfMoment, timeOf } from "../time";

export default function ReturnPage() {
  const [text, setText] = useState("");
  const [asked, setAsked] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [ticket, setTicket] = useState<Ticket | null>(null);

  function ask(event: FormEvent) {
    event.preventDefault();
    const id = text.match(/^\s*№?\s*(\d{1,9})\s*$/)?.[1] ?? "";
    setTicket(null);
    setFailure(id ? "" : "Рақами пас аз аломати № -ро нависед");
    setAsked(id);
  }

  async function giveBack() {
    setBusy(true);
    try {
      setTicket(await send<Ticket>("POST", `tickets/${asked}/return`));
      setText("");
    } catch (reason) {
      setFailure((reason as Error).message);
    }
    setBusy(false);
  }

  return (
    <main className="flex w-full max-w-[600px] flex-col gap-xl px-lg py-xl lg:px-3xl lg:py-2xl">
      <h1 className="text-display-lg-mobile lg:text-headline-lg">Баргардонидан</h1>
      <form onSubmit={ask} className="flex flex-col gap-sm">
        <label htmlFor="ticket" className="text-label-lg">
          Рақами билет
        </label>
        <div className="flex gap-sm max-sm:flex-col">
          <input
            id="ticket"
            inputMode="numeric"
            autoComplete="off"
            autoFocus
            placeholder="№"
            value={text}
            readOnly={busy}
            aria-invalid={!!failure}
            aria-describedby={failure ? "ticket-error" : undefined}
            onChange={(event) => {
              setText(event.target.value);
              setFailure("");
            }}
            className={`${field} tabular-nums`}
          />
          <button disabled={busy || !text.trim()} className={`${white} shrink-0`}>
            Баргардонидан
          </button>
        </div>
        {failure && (
          <p id="ticket-error" role="alert" className="text-label-lg text-brand-red">
            {failure}
          </p>
        )}
      </form>

      <div role="status">
        {ticket && (
          <div className="flex flex-col gap-lg border-t border-border pt-xl tabular-nums">
            <h2 className="flex items-center gap-sm text-title-md">
              <CircleCheck size={20} aria-hidden className="shrink-0 text-turquoise" />
              Билети № {ticket.id} баргашт
            </h2>
            <p className="text-display-lg">{money(ticket.pricePaid)}</p>
            <div>
              <p className="text-title-lg wrap-anywhere">{ticket.movieTitle}</p>
              <p className="text-body-md text-text-secondary">
                {dateOfMoment(ticket.startsAt)}, {timeOf(ticket.startsAt)}, {ticket.hallName}
                <br />
                Қатор {ticket.row}, ҷой {ticket.number}
              </p>
            </div>
          </div>
        )}
      </div>

      {asked && (
        <Confirm
          text={`Билети № ${asked}-ро баргардонед?`}
          note="Рақамро бо билет муқоиса кунед. Билет дарҳол бекор мешавад ва онро барқарор кардан намешавад."
          yes="Баргардонидан"
          run={giveBack}
          close={() => setAsked("")}
        />
      )}
    </main>
  );
}
