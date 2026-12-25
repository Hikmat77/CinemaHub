import { QRCodeSVG } from "qrcode.react";
import { Link } from "react-router";
import { serverNow, type Ticket } from "../api";
import { dateOfMoment, timeOf } from "../time";
import { notches } from "./ReviewTicket";

const names = {
  Active: "Фаъол",
  Listed: "Дар бозор",
  Used: "Истифодашуда",
  Cancelled: "Бекоршуда",
};
const colors = { Active: "text-turquoise", Listed: "text-amber", Used: "", Cancelled: "" };

export const isOver = ({ status, endsAt }: Ticket) =>
  (status === "Active" || status === "Listed") && Date.parse(endsAt) <= serverNow();

export function stateOf(ticket: Ticket) {
  if (isOver(ticket)) return { name: "Сеанс гузашт", color: "", works: false };
  const { status } = ticket;
  return { name: names[status], color: colors[status], works: status === "Active" };
}

type Props = { ticket: Ticket; linked?: boolean };

export default function TicketCard({ ticket, linked }: Props) {
  const { code, movieTitle, cinemaName, hallName, startsAt, row, number } = ticket;
  const { name, color, works } = stateOf(ticket);
  return (
    <article
      className={`relative flex rounded-md border border-border bg-panel tabular-nums ${linked ? "hover:border-text-secondary has-focus-visible:outline-2 has-focus-visible:outline-primary" : ""}`}
    >
      <div className="flex min-w-0 grow flex-col justify-between gap-sm p-md sm:p-lg">
        <div>
          {linked && (
            <p className="mb-xs flex flex-wrap justify-between gap-x-md text-label-sm text-text-secondary lg:text-label-lg">
              <span className={color}>{name}</span>
              <span className="text-primary">{ticket.pricePaid.toLocaleString("ru")} сомонӣ</span>
            </p>
          )}
          <h2
            className={`line-clamp-2 text-title-md wrap-anywhere ${linked ? "lg:text-title-lg" : ""}`}
          >
            {linked ? (
              <Link
                to={`/tickets/${ticket.id}`}
                className="outline-none after:absolute after:inset-0 after:z-10 after:rounded-md"
              >
                {movieTitle}
              </Link>
            ) : (
              movieTitle
            )}
          </h2>
          <p className={`text-label-sm text-text-secondary ${linked ? "lg:text-body-md" : ""}`}>
            {dateOfMoment(startsAt)}, {timeOf(startsAt)}
            <br />
            {cinemaName}, {hallName}
          </p>
        </div>
        <p className="flex items-center gap-sm text-title-md">
          Қатор {row}
          <span className="sr-only">, ҷой</span>
          <span className="flex h-7 min-w-7 items-center justify-center rounded-sm bg-amber px-xs text-label-lg font-bold text-on-amber">
            {number}
          </span>
        </p>
        <p className="text-label-sm whitespace-nowrap">{code}</p>
      </div>
      <div className="relative flex shrink-0 items-center rounded-r-[11px] border-l-2 border-dashed border-border-strong bg-primary">
        {notches}
        <QRCodeSVG
          value={code}
          size={136}
          marginSize={4}
          title={`QR ${code}`}
          className={`rounded-r-[11px] ${works ? "" : "opacity-20"}`}
        />
      </div>
    </article>
  );
}
