import type { useSwipe } from "../swipe";

type Props = {
  swipe: ReturnType<typeof useSwipe>;
  id: number;
  text: string;
  name: string;
  busy?: boolean;
  run: () => void;
};

export default function SwipeButton({ swipe, id, text, name, busy, run }: Props) {
  return (
    <button
      type="button"
      disabled={busy}
      onFocus={() => swipe.open(id)}
      onBlur={swipe.close}
      onClick={run}
      className="absolute inset-y-0 right-0 w-[calc(var(--swipe)*-1)] overflow-hidden bg-brand-red text-label-lg whitespace-nowrap text-on-brand-red transition-[width] group-data-moving:transition-none"
    >
      {text}
      <span className="sr-only">: {name}</span>
    </button>
  );
}
