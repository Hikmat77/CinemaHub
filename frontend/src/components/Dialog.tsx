import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

type Props = { title: string; wide?: boolean; close: () => void; children: ReactNode };

export default function Dialog({ title, wide, close, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current!.showModal(), []);

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={(event) => event.target === event.currentTarget && close()}
      className={`m-auto bg-panel text-primary backdrop:bg-background/80 ${wide ? "h-dvh max-h-none w-full max-w-none lg:h-[80dvh] lg:w-[880px] lg:rounded-lg lg:border lg:border-border-strong" : "w-[480px] max-w-[calc(100vw-32px)] rounded-lg border border-border-strong"}`}
    >
      <div className="sticky top-0 z-10 flex h-[72px] items-center justify-between gap-md border-b border-border bg-panel px-lg lg:px-xl">
        <h2 className="text-title-lg">{title}</h2>
        <button
          type="button"
          aria-label="Пӯшидан"
          onClick={() => dialog.current!.close()}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-sm border border-border-strong bg-surface-elevated hover:border-text-secondary"
        >
          <X size={20} />
        </button>
      </div>
      <div className="flex flex-col gap-lg p-lg lg:p-xl">{children}</div>
    </dialog>
  );
}
