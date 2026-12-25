import { Clapperboard, CupSoda, Repeat2, Ticket } from "lucide-react";
import { useState } from "react";
import { getPage, type Payment } from "../api";
import { waiting } from "../components/AdminCinema";
import Pagination from "../components/Pagination";
import PaymentDetails, { purposes } from "../components/PaymentDetails";
import Period, { CinemaFilter, useFilter } from "../components/Period";
import Problem from "../components/Problem";
import { money } from "../components/TicketPaper";
import { useLoad } from "../load";
import { isSuper } from "../people";
import { dark } from "../styles";
import { dayOf, timeOf } from "../time";
import { useUser } from "../user";

const icons = {
  Booking: Ticket,
  ScreeningPledge: Clapperboard,
  TicketListing: Repeat2,
  FoodOrder: CupSoda,
};

export default function AdminPaymentsPage() {
  const me = useUser()!;
  const { params, filter } = useFilter();
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const cinema = params.get("cinema") ?? "";
  const page = params.get("page") ?? "1";
  const [openId, setOpenId] = useState<number>();
  const { data, error, loading, retry } = useLoad(() => {
    const query = new URLSearchParams({ pageNumber: page, pageSize: "20" });
    if (from) query.set("from", from);
    if (to) query.set("to", to);
    if (cinema) query.set("cinemaId", cinema);
    return getPage<Payment>(`payments?${query}`);
  }, [from, to, cinema, page]);

  const items = data?.items ?? [];
  const days = [...new Set(items.map(({ paidAt }) => dayOf(paidAt)))];
  const open = items.find(({ id }) => id === openId);

  return (
    <main className="flex w-full max-w-[1200px] flex-col gap-xl px-lg py-xl lg:px-3xl lg:py-2xl">
      <h1 className="text-display-lg-mobile lg:text-headline-lg">Пардохтҳо</h1>
      <Period from={from} to={to}>
        <CinemaFilter />
        {(from || to) && (
          <button
            type="button"
            onClick={() => filter({ from: "", to: "" })}
            className={`${dark} order-last max-sm:w-full`}
          >
            Ҳамаи рӯзҳо
          </button>
        )}
      </Period>
      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        waiting
      ) : !items.length ? (
        <p role="status" className="text-body-lg text-text-secondary">
          Пардохт нест
        </p>
      ) : (
        <div aria-busy={loading} className="flex max-w-[800px] flex-col gap-2xl pt-md">
          {days.map((day) => (
            <section key={day} className="flex flex-col gap-lg">
              <h2 className="text-headline-md tabular-nums">{day}</h2>
              <ul className="flex flex-col gap-xl">
                {items
                  .filter(({ paidAt }) => dayOf(paidAt) === day)
                  .map(({ id, purpose, amount, refundedAmount, method, cinemaName, paidAt }) => {
                    const Icon = icons[purpose];
                    const returned = refundedAmount === amount && amount > 0;
                    return (
                      <li key={id} className="group relative flex items-center gap-lg">
                        <Icon
                          size={36}
                          strokeWidth={1.5}
                          aria-hidden
                          className={`shrink-0 ${returned ? "text-text-secondary" : ""}`}
                        />
                        <div className="flex min-w-0 grow flex-col">
                          <button
                            type="button"
                            aria-haspopup="dialog"
                            onClick={() => setOpenId(id)}
                            className="text-left text-title-md after:absolute after:inset-0 group-hover:underline"
                          >
                            {purposes[purpose]}
                            <span className="sr-only">, № {id}</span>
                          </button>
                          <p className="text-body-md wrap-anywhere text-text-secondary tabular-nums">
                            {timeOf(paidAt)}, {method === "Cash" ? "нақд" : "корт"}
                            {isSuper(me) && !cinema && (
                              <span className="block sm:inline">
                                <span className="max-sm:hidden">, </span>
                                {cinemaName}
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="shrink-0 text-right tabular-nums">
                          <p
                            className={`text-headline-md lg:text-[28px] ${returned ? "text-text-secondary line-through" : ""}`}
                          >
                            {money(amount).replace(" сомонӣ", "")}
                            <span className="sr-only"> сомонӣ</span>
                          </p>
                          {refundedAmount > 0 && (
                            <p className="text-label-lg text-amber">
                              {returned
                                ? "Баргашт"
                                : `Баргашт ${refundedAmount.toLocaleString("ru")}`}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
              </ul>
            </section>
          ))}
          <Pagination total={data.totalPages} onClick={() => scrollTo(0, 0)} />
        </div>
      )}
      {open && (
        <PaymentDetails
          key={open.id}
          payment={open}
          reload={retry}
          close={() => setOpenId(undefined)}
        />
      )}
    </main>
  );
}
