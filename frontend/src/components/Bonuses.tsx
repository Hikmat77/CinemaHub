import { Link } from "react-router";
import { get, type Loyalty } from "../api";
import { useLoad } from "../load";

export const levels = {
  Bronze: "Биринҷӣ",
  Silver: "Нуқрагӣ",
  Gold: "Тиллоӣ",
  Platinum: "Платинагӣ",
};

export default function Bonuses() {
  const { data, error, retry } = useLoad(() => get<Loyalty>("loyalty/me"), []);

  return (
    <section
      aria-busy={!data && !error}
      className="flex w-full max-w-[420px] flex-col gap-lg rounded-lg border border-border bg-panel p-xl"
    >
      <div className="flex flex-col gap-xs">
        <div className="flex items-center justify-between gap-md">
          <h2 className="text-body-md text-text-secondary">Бонусҳои ман</h2>
          <Link
            to="/profile/bonuses"
            className="-my-md py-md text-label-lg underline underline-offset-4"
          >
            Таърих
          </Link>
        </div>
        {error ? (
          <div role="alert">
            <p className="text-body-lg">{error}</p>
            <button
              type="button"
              onClick={retry}
              className="py-md text-label-lg underline underline-offset-4"
            >
              Аз нав кӯшиш кардан
            </button>
          </div>
        ) : (
          <p className="text-display-lg tabular-nums">
            {data ? `${data.balance.toLocaleString("ru")} сомонӣ` : "…"}
          </p>
        )}
      </div>
      <p className="text-body-md">
        {data && `Аз ҳар билет ${data.bonusPercent}% бармегардад. `}
        То нисфи нархи билетро бо бонус пардохт кардан мумкин аст.
      </p>
      {data && (
        <p className="border-t border-border pt-lg text-body-md text-text-secondary">
          Сатҳи шумо: <span className="text-label-lg text-primary">{levels[data.level]}</span>
        </p>
      )}
    </section>
  );
}
