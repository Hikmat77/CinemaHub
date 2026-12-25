import { useState, type FormEvent } from "react";
import { saveTokens, send, type Tokens } from "../api";
import { white } from "../styles";
import NewPassword from "./NewPassword";
import PasswordField from "./PasswordField";
import Row from "./Row";

export default function ChangePassword({ email }: { email: string }) {
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function change(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setDone(false);
    try {
      await send<boolean>("POST", "auth/change-password", {
        currentPassword: current,
        newPassword: password,
      });
      saveTokens(await send<Tokens>("POST", "auth/login", { email, password }).catch(() => null));
      dispatchEvent(new Event("login"));
      setCurrent("");
      setPassword("");
      setDone(true);
    } catch (reason) {
      setError((reason as Error).message);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={change} noValidate className="flex flex-col gap-lg">
      <input hidden readOnly value={email} autoComplete="username" />

      <Row id="current" label="Пароли ҳозира">
        <PasswordField
          id="current"
          value={current}
          change={setCurrent}
          autoComplete="current-password"
        />
      </Row>
      <NewPassword label="Пароли нав" value={password} change={setPassword} />

      {error && (
        <p role="alert" className="text-label-lg text-brand-red">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy} className={white}>
        Иваз кардани парол
      </button>
      <p role="status" className="text-body-md">
        {done && "Парол иваз шуд. Дар дастгоҳҳои дигар аз нав ворид шавед."}
      </p>
    </form>
  );
}
