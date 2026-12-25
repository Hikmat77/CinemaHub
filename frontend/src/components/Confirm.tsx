import { useEffect, useRef, type ReactNode } from "react";
import { dark, white } from "../styles";

type Props = {
  icon?: ReactNode;
  text: string;
  note?: string;
  yes: string;
  no?: string;
  run?: () => void;
  close: () => void;
};

export default function Confirm({ icon, text, note, yes, no = "Не", run, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current!.showModal(), []);

  return (
    <dialog
      ref={dialog}
      aria-label={text}
      onClose={() => {
        close();
        if (dialog.current!.returnValue) run?.();
      }}
      className="m-auto w-[420px] max-w-[calc(100vw-32px)] rounded-lg border border-border-strong bg-panel p-xl text-primary backdrop:bg-background/80"
    >
      <div className="flex gap-md">
        {icon}
        <div className="flex min-w-0 flex-col gap-sm">
          <p className="text-title-lg wrap-anywhere">{text}</p>
          {note && <p className="text-body-md text-text-secondary">{note}</p>}
        </div>
      </div>
      <div className="mt-xl flex flex-wrap gap-md">
        <button type="button" onClick={() => dialog.current!.close("yes")} className={white}>
          {yes}
        </button>
        {no && (
          <button type="button" onClick={() => dialog.current!.close()} className={dark}>
            {no}
          </button>
        )}
      </div>
    </dialog>
  );
}
