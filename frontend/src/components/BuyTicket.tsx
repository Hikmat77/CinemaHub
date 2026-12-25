import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { send, type Listing, type Ticket } from "../api";
import { dark, white } from "../styles";
import { dayOf, timeOf } from "../time";
import Dialog from "./Dialog";
import TestCards from "./TestCards";
import { money } from "./TicketPaper";

type Props = { listing: Listing; done: () => void; close: () => void };

export default function BuyTicket({ listing, done, close }: Props) {
  const { id, movieTitle, cinemaName, hallName, startsAt, row, number, price } = listing;
  const [testCard, setTestCard] = useState("ok");
  const [state, setState] = useState<"ready" | "busy" | "bought" | "gone">("ready");
  const [error, setError] = useState("");

  async function buy(event: FormEvent) {
    event.preventDefault();
    setState("busy");
    setError("");
    try {
      await send<Ticket>("POST", `ticketmarket/${id}/buy`, { testCard });
      setState("bought");
      done();
    } catch (reason) {
      const { message, status } = reason as Error & { status?: number };
      const gone = status === 409 || status === 404;
      setError(message);
      setState(gone ? "gone" : "ready");
      if (gone) done();
    }
  }

  const bought = state === "bought";
  return (
    <Dialog title={bought ? "Билет аз они шумост" : "Харидани билет"} close={close}>
      <div className="flex flex-col gap-xs tabular-nums">
        <p className="text-headline-md wrap-anywhere">{movieTitle}</p>
        <p className="text-body-md text-text-secondary">
          {dayOf(startsAt)}, {timeOf(startsAt)}
          <br />
          {cinemaName}, {hallName}
        </p>
        <p className="mt-sm text-title-lg text-amber">
          Қатор {row}, ҷой {number}
        </p>
      </div>
      {bought || state === "gone" ? (
        <>
          <p role="status" className={`text-body-lg ${bought ? "" : "text-brand-red"}`}>
            {bought ? "Билет бо рамзи нав дар «Билетҳои ман» аст." : error}
          </p>
          <div className="flex flex-wrap gap-md">
            {bought && (
              <Link to="/tickets" className={white}>
                Билетҳои ман
              </Link>
            )}
            <form method="dialog">
              <button className={bought ? dark : white}>Фаҳмо</button>
            </form>
          </div>
        </>
      ) : (
        <form onSubmit={buy} className="flex flex-col gap-xl">
          <TestCards
            value={testCard}
            choose={(card) => {
              setTestCard(card);
              setError("");
            }}
          />
          {error && (
            <p role="alert" className="text-label-lg text-brand-red">
              {error}
            </p>
          )}
          <button disabled={state === "busy"} className={white}>
            Харидан, {money(price)}
          </button>
        </form>
      )}
    </Dialog>
  );
}
