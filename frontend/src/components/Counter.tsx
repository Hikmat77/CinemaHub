import { Minus, Plus } from "lucide-react";

const round =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary hover:opacity-80 disabled:opacity-30";

type Props = {
  name: string;
  value: number;
  limit: number;
  busy: boolean;
  change: (value: number) => void;
};

export default function Counter({ name, value, limit, busy, change }: Props) {
  return (
    <div role="group" aria-label={name} className="relative flex items-center">
      {value > 0 && (
        <>
          <button
            type="button"
            aria-label="Кам кардан"
            disabled={busy}
            onClick={() => change(value - 1)}
            className={round}
          >
            <Minus size={20} aria-hidden />
          </button>
          <span aria-live="polite" className="w-10 text-title-lg">
            {value}
          </span>
        </>
      )}
      <button
        type="button"
        aria-label="Илова кардан"
        disabled={busy || value === limit}
        onClick={() => change(value + 1)}
        className={round}
      >
        <Plus size={20} aria-hidden />
      </button>
      {value === limit && (
        <p className="absolute top-full left-1/2 mt-xs -translate-x-1/2 text-label-sm whitespace-nowrap text-text-secondary">
          Танҳо {limit} дона мумкин
        </p>
      )}
    </div>
  );
}
