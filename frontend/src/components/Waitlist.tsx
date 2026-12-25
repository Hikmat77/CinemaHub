import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { get, send, type SeatPlan, type WaitlistEntry } from "../api";
import { useLoad } from "../load";
import { quiet, white } from "../styles";
import { useUser } from "../user";
import LoginLink from "./LoginLink";

type Props = { showtimeId: number; plan: SeatPlan; refresh: () => void };

export default function Waitlist({ showtimeId, plan, refresh }: Props) {
  const user = useUser();
  const {
    data: entries,
    loading,
    retry,
  } = useLoad(
    async () => (user ? await get<WaitlistEntry[]>("waitlist/my") : null),
    [user?.id, plan],
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const waiting = entries?.find(
    (entry) => entry.showtimeId === showtimeId && entry.status === "Waiting",
  );

  async function change(run: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await run();
      retry();
    } catch (reason) {
      setError((reason as Error).message);
      refresh();
    }
    setBusy(false);
  }

  const text = "Ба рӯйхати интизорӣ";
  return (
    <div className="flex flex-col gap-md">
      <div role="status">
        {waiting && (
          <p className="flex items-start gap-md rounded-sm border border-border-strong bg-surface-elevated p-lg text-body-md">
            <CircleCheck size={20} aria-hidden className="shrink-0 text-turquoise" />
            Агар ҷой холӣ шавад, огоҳӣ меравад
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="text-label-lg text-brand-red">
          {error}
        </p>
      )}
      {user === null ? (
        <LoginLink className={white}>{text}</LoginLink>
      ) : (
        !waiting && (
          <button
            type="button"
            disabled={busy || !user || (loading && !entries)}
            onClick={() => change(() => send("POST", "waitlist", { showtimeId }))}
            className={white}
          >
            {text}
          </button>
        )
      )}
      {waiting && (
        <button
          type="button"
          disabled={busy}
          onClick={() => change(() => send("DELETE", `waitlist/${waiting.id}`))}
          className={`${quiet} my-0 disabled:opacity-50`}
        >
          Аз рӯйхати интизорӣ баромадан
        </button>
      )}
    </div>
  );
}
