import type { News } from "../seats";

export default function LiveNews({ news }: { news?: News }) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-[78px] lg:top-[136px] z-30 flex justify-center px-lg"
    >
      {news && (
        <p
          key={news.ids.join()}
          className="live-news flex items-center gap-md rounded-full border border-border-strong bg-panel px-xl py-md text-label-lg tabular-nums shadow-2xl"
        >
          <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-brand-red" />
          {news.text}
        </p>
      )}
    </div>
  );
}
