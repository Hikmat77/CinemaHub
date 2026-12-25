import { useEffect, useRef, useState, type ReactNode } from "react";

const notch = "absolute -left-[9px] size-[18px] rounded-full border border-border bg-background";
export const notches = (
  <>
    <span aria-hidden className={`${notch} -top-[9px] [clip-path:inset(8px_0_0_0)]`} />
    <span aria-hidden className={`${notch} -bottom-[9px] [clip-path:inset(0_0_8px_0)]`} />
  </>
);

export function ReviewText({ text }: { text: string }) {
  const paragraph = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);

  useEffect(() => {
    if (open) return;
    const observer = new ResizeObserver(([{ target }]) =>
      setLong(target.scrollHeight > target.clientHeight),
    );
    observer.observe(paragraph.current!);
    return () => observer.disconnect();
  }, [open]);

  function toggle() {
    setOpen(!open);
    if (open) requestAnimationFrame(() => paragraph.current?.scrollIntoView({ block: "nearest" }));
  }

  return (
    <div>
      <p
        ref={paragraph}
        className={`scroll-my-[104px] text-body-lg wrap-anywhere whitespace-pre-line ${open ? "" : "line-clamp-4"}`}
      >
        {text}
      </p>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          onClick={toggle}
          className="-mb-md h-11 text-label-lg text-amber hover:underline"
        >
          {open ? "Пӯшидан" : "Дигар"}
        </button>
      )}
    </div>
  );
}

export function Ticket({ score, children }: { score: number; children: ReactNode }) {
  return (
    <article className="flex h-full min-h-32 rounded-md border border-border bg-panel">
      <div
        className={`flex w-20 shrink-0 flex-col items-center justify-center rounded-l-[11px] tabular-nums lg:w-24 ${score === 10 ? "bg-amber text-on-amber" : "bg-surface-elevated text-amber"}`}
      >
        <span className="text-display-lg">{score || "–"}</span>
        <span className="text-label-sm">аз 10</span>
      </div>
      <div className="relative flex min-w-0 grow flex-col justify-center gap-md border-l-2 border-dashed border-border-strong py-lg pr-lg pl-xl lg:pr-xl">
        {notches}
        {children}
      </div>
    </article>
  );
}
