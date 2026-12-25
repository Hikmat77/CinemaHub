import { Armchair, Ban, Ticket } from "lucide-react";
import type { ReactNode } from "react";
import { get, getPage, type Booking, type Notification } from "./api";
import { brief } from "./seats";
import { timeOf } from "./time";

export type Refusal = {
  icon: ReactNode;
  text: string;
  note: string;
  yes: string;
  no: string;
  to?: string;
};

export async function refusalOf(
  text: string,
  showtimeId: number,
  seats: string,
): Promise<Refusal | undefined> {
  if (text === "Ҷой аллакай банд аст")
    return {
      icon: <Armchair aria-hidden className="shrink-0 text-brand-red" />,
      text,
      note: "Каси дигар онро пештар гирифт. Ҷойи дигарро интихоб кунед.",
      yes: "Ҷойи дигар",
      no: "Пӯшидан",
      to: seats,
    };

  if (text === "Шумо барои ин сеанс брони напардохта доред") {
    const bookings = await get<Booking[]>("bookings/my");
    const booking = bookings.find(
      (item) => item.showtimeId === showtimeId && item.status === "Pending",
    );
    return (
      booking && {
        icon: <Ticket aria-hidden className="shrink-0 text-amber" />,
        text,
        note: `${brief(booking.seats)}. То соати ${timeOf(booking.expiresAt)} пардохт кунед, вагарна ҷойҳо озод мешаванд.`,
        yes: "Ба пардохт",
        no: "Пӯшидан",
        to: `/bookings/${booking.id}/payment`,
      }
    );
  }

  if (text === "Шумо муваққатан брон карда наметавонед") {
    const { items } = await getPage<Notification>("notifications?pageSize=100");
    return {
      icon: <Ban aria-hidden className="shrink-0 text-brand-red" />,
      text,
      note:
        items.find(({ title }) => title === "Брон муваққатан баста шуд")?.body ??
        "Шумо дар 24 соат 3 бор ҷой банд карда, пул надодед. Брон барои 24 соат баста шуд.",
      yes: "Фаҳмо",
      no: "",
    };
  }
}
