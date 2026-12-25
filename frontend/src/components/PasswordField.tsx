import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { field } from "../styles";

type Props = {
  id: string;
  value: string;
  change: (value: string) => void;
  describedBy?: string;
  autoComplete: "current-password" | "new-password";
};

export default function PasswordField({ id, value, change, autoComplete, describedBy }: Props) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        aria-describedby={describedBy}
        type={shown ? "text" : "password"}
        value={value}
        maxLength={100}
        autoComplete={autoComplete}
        autoCapitalize="none"
        spellCheck={false}
        onChange={(event) => change(event.target.value)}
        className={`${field} pr-12`}
      />
      <button
        type="button"
        aria-label={shown ? "Пинҳон кардани парол" : "Нишон додани парол"}
        onClick={() => setShown(!shown)}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-sm text-text-secondary hover:text-primary"
      >
        {shown ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  );
}
