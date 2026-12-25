import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { get, serverNow, type PromoCode } from "../api";
import { waiting } from "../components/AdminCinema";
import Problem from "../components/Problem";
import PromoCodeForm from "../components/PromoCodeForm";
import { useLoad } from "../load";
import { white } from "../styles";
import { dayOf } from "../time";

function whyNot({ isActive, validFrom, validTo, usedCount, maxUses }: PromoCode) {
  if (!isActive) return "Хомӯш аст";
  if (Date.parse(validTo) <= serverNow()) return "Мӯҳлаташ гузашт";
  if (usedCount >= maxUses) return "Тамом шуд";
  if (Date.parse(validFrom) > serverNow()) return `Аз ${dayOf(validFrom)} сар мешавад`;
}

function Coupon({ promo, edit }: { promo: PromoCode; edit: () => void }) {
  const { code, discountPercent, validTo, usedCount, maxUses } = promo;
  const reason = whyNot(promo);
  const paper = reason ? "bg-surface-elevated text-text-secondary" : "bg-primary text-on-primary";
  return (
    <button
      type="button"
      onClick={edit}
      className="flex w-full text-left tabular-nums hover:opacity-90"
    >
      <span className="sr-only">Таҳрир: </span>
      <span
        className={`pass-main flex w-[104px] shrink-0 items-center justify-center rounded-l-md text-[32px] font-bold sm:w-[136px] sm:text-[40px] ${reason ? paper : "bg-brand-red text-on-brand-red"}`}
      >
        −{discountPercent}%
      </span>
      <span
        className={`pass-stub flex min-h-[136px] min-w-0 grow flex-col justify-center gap-xs rounded-r-md border-l-2 border-dashed border-background px-lg py-md sm:px-xl ${paper}`}
      >
        <span className="text-headline-md wrap-anywhere">{code}</span>
        <span className="text-body-md">
          {usedCount.toLocaleString("ru")} аз {maxUses.toLocaleString("ru")} бор истифода шуд
        </span>
        <span className="text-label-lg">{reason ?? `То ${dayOf(validTo)}`}</span>
      </span>
    </button>
  );
}

export default function AdminPromoCodesPage() {
  const { data, error, retry } = useLoad(() => get<PromoCode[]>("promocodes"), []);
  const [editing, setEditing] = useState<PromoCode | "new" | null>(null);

  const groups = [
    { title: "Кор мекунанд", promos: data?.filter((promo) => !whyNot(promo)) ?? [] },
    { title: "Кор намекунанд", promos: data?.filter(whyNot) ?? [] },
  ];

  return (
    <main className="flex w-full max-w-[1200px] flex-col gap-xl px-lg py-xl lg:gap-2xl lg:px-3xl lg:py-2xl">
      <div className="flex flex-col gap-xs">
        <Link
          to="/admin/prices"
          className="-mt-md inline-flex h-11 items-center gap-sm self-start text-label-lg text-text-secondary hover:text-primary"
        >
          <ArrowLeft size={18} aria-hidden />
          Нархҳо
        </Link>
        <div className="flex flex-col gap-lg sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-display-lg-mobile lg:text-headline-lg">Промокодҳо</h1>
          {data && (
            <button type="button" onClick={() => setEditing("new")} className={`${white} shrink-0`}>
              Промокоди нав
            </button>
          )}
        </div>
      </div>
      {error && <Problem text={error} retry={retry} />}
      {!data && !error && waiting}
      {data && !data.length && (
        <p role="status" className="text-body-lg text-text-secondary">
          Ҳоло промокод нест
        </p>
      )}
      {groups.map(
        ({ title, promos }) =>
          promos.length > 0 && (
            <section key={title} className="flex flex-col gap-lg">
              <h2 className="text-title-lg lg:text-headline-md">{title}</h2>
              <ul className="grid gap-xl lg:grid-cols-2">
                {promos.map((promo) => (
                  <li key={promo.id}>
                    <Coupon promo={promo} edit={() => setEditing(promo)} />
                  </li>
                ))}
              </ul>
            </section>
          ),
      )}
      {editing && (
        <PromoCodeForm
          promo={editing === "new" ? null : editing}
          reload={retry}
          close={() => setEditing(null)}
        />
      )}
    </main>
  );
}
