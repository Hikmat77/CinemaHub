import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { send, type Listing, type Ticket } from "../api";
import { dark, white } from "../styles";
import TicketPaper, { money } from "./TicketPaper";

export default function SellTicket({ ticket }: { ticket: Ticket }) {
  const { id, pricePaid } = ticket;
  const navigate = useNavigate();
  const { state } = useLocation();
  const [price, setPrice] = useState(String(pricePaid));
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const over = Number(price) > pricePaid;
  const error = over ? `Нарх аз ${money(pricePaid)} зиёд набошад` : failure;

  const leave = () =>
    state?.inside ? navigate(-1) : navigate(`/tickets/${id}`, { replace: true });

  async function sell(event: FormEvent) {
    event.preventDefault();
    if (!Number(price)) return setFailure("Нарх бояд аз 0 зиёд бошад");
    setBusy(true);
    setFailure("");
    try {
      await send<Listing>("POST", "ticketmarket", { ticketId: id, price: Number(price) });
      leave();
    } catch (reason) {
      setFailure((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={sell} className="flex flex-col gap-xl">
      <TicketPaper ticket={ticket}>
        <div className="flex w-full max-w-[280px] flex-col gap-md py-lg">
          <label htmlFor="price" className="text-title-lg">
            Нархи фурӯш, сомонӣ
          </label>
          <input
            id="price"
            inputMode="decimal"
            autoComplete="off"
            value={price}
            aria-invalid={!!error}
            aria-describedby="price-error price-note"
            onChange={(event) => {
              const text = event.target.value.replace(",", ".");
              if (!/^\d{0,7}(\.\d{0,2})?$/.test(text)) return;
              setPrice(text);
              setFailure("");
            }}
            className="h-18 w-full rounded-md border-2 border-on-primary text-center text-display-lg focus-visible:outline-on-primary"
          />
          <p id="price-note" className="text-body-md">
            На зиёда аз {money(pricePaid)}, ки додаед. Комиссия нест, тамоми маблағ ба шумо мерасад.
          </p>
        </div>
      </TicketPaper>
      <div className="flex flex-col gap-md">
        <p id="price-error" role="alert" className="text-label-lg text-brand-red empty:hidden">
          {error}
        </p>
        <div className="flex flex-wrap gap-sm *:grow sm:*:grow-0">
          <button disabled={busy || over} className={white}>
            Ба бозор гузоштан
          </button>
          <button type="button" disabled={busy} onClick={leave} className={dark}>
            Бекор кардан
          </button>
        </div>
        <p className="text-body-md text-text-secondary">
          Фурӯш то 30 дақиқа пеш аз сеанс давом мекунад. То билет дар бозор аст, бо он даромадан
          намешавад, вале эълонро бекор кардан мумкин.
        </p>
      </div>
    </form>
  );
}
