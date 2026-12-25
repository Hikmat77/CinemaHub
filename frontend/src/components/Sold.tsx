import { CircleCheck } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import type { Booking, Ticket } from "../api";
import { dark, white } from "../styles";
import { dateOfMoment, timeOf } from "../time";
import { money } from "./TicketPaper";

type Sale = Pick<Booking, "movieTitle" | "cinemaName" | "hallName" | "startsAt"> & {
  userId: number;
  bookingId: number;
  amount: number;
  tickets: Pick<Ticket, "id" | "code" | "row" | "number" | "pricePaid">[];
};

export const saveSale = (sale: Sale) => sessionStorage.setItem("sale", JSON.stringify(sale));

export function lastSale(userId: number) {
  const sale = JSON.parse(sessionStorage.getItem("sale") ?? "null") as Sale | null;
  return sale?.userId === userId ? sale : null;
}

export default function Sold({ sale, next }: { sale: Sale; next: () => void }) {
  return (
    <div className="flex flex-col gap-xl lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start print:block">
      <ul className="grid gap-md min-[90rem]:grid-cols-2 print:block">
        {sale.tickets.map(({ id, code, row, number, pricePaid }) => (
          <li
            key={id}
            className="flex break-inside-avoid gap-lg rounded-md bg-primary p-lg text-on-primary max-sm:flex-col max-sm:items-center max-sm:text-center print:mb-lg print:flex-row print:border print:text-left"
          >
            <QRCodeSVG
              value={code}
              size={144}
              marginSize={2}
              title={`QR ${code}`}
              className="shrink-0"
            />
            <div className="flex min-w-0 flex-col gap-xs text-body-md tabular-nums">
              <p className="text-title-lg wrap-anywhere">{sale.movieTitle}</p>
              <p>
                {dateOfMoment(sale.startsAt)}, {timeOf(sale.startsAt)}
                <br />
                {sale.cinemaName}, {sale.hallName}
              </p>
              <p className="text-title-lg">
                Қатор {row}, ҷой {number}
              </p>
              <p>
                № {id}, {money(pricePaid)}
                <br />
                {code}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <section className="flex flex-col gap-lg border-border bg-background max-lg:sticky max-lg:bottom-0 max-lg:-mx-lg max-lg:border-t max-lg:p-lg lg:sticky lg:top-xl lg:rounded-lg lg:border lg:bg-panel lg:p-xl print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-x-lg gap-y-sm lg:flex-col lg:items-start">
          <h2 role="status" className="flex items-center gap-sm text-title-md">
            <CircleCheck size={20} aria-hidden className="shrink-0 text-turquoise" />
            Пардохт қабул шуд
          </h2>
          <p className="text-title-lg tabular-nums lg:text-display-lg">{money(sale.amount)}</p>
        </div>
        <div className="flex gap-sm *:grow *:px-sm lg:flex-col">
          <button type="button" autoFocus onClick={() => print()} className={white}>
            Чоп кардан
          </button>
          <button type="button" onClick={next} className={dark}>
            Мизоҷи нав
          </button>
        </div>
      </section>
    </div>
  );
}
