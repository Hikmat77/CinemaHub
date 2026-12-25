import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router";
import Entry from "../components/Entry";
import PasswordField from "../components/PasswordField";
import Row from "../components/Row";
import { useLogin } from "../login";
import { dark, field, quiet, white } from "../styles";
import { useUser } from "../user";

export default function LoginPage() {
  const user = useUser();
  const { from, state, invited, login, opened } = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email, password);
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  if (user) return <Navigate to={from} replace />;

  return (
    <Entry
      title="Даромадан"
      opened={opened}
      text={invited ? "Дӯстон шуморо интизоранд" : "Билетҳои шумо дар ин ҷо"}
      stub={
        <>
          <span className="text-body-md text-text-secondary">Ҳисоб надоред?</span>
          <Link to="/register" state={state} className={dark}>
            Бақайдгирӣ
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-lg">
        <Row id="email" label="Email">
          <input
            id="email"
            type="email"
            value={email}
            maxLength={256}
            autoComplete="username"
            placeholder="farhod@example.tj"
            onChange={(event) => setEmail(event.target.value)}
            className={field}
          />
        </Row>
        <Row
          id="password"
          label="Парол"
          link={
            <Link to="/forgot-password" state={state} className={quiet}>
              Паролро фаромӯш кардед?
            </Link>
          }
        >
          <PasswordField
            id="password"
            value={password}
            change={setPassword}
            autoComplete="current-password"
          />
        </Row>
        {error && (
          <p role="alert" className="text-label-lg text-brand-red">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={white}>
          Даромадан
        </button>
      </form>
    </Entry>
  );
}
