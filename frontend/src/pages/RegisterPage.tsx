import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { send } from "../api";
import Entry from "../components/Entry";
import NewPassword from "../components/NewPassword";
import PasswordField from "../components/PasswordField";
import Row from "../components/Row";
import { useLogin } from "../login";
import { dark, field, white } from "../styles";
import { useUser, type User } from "../user";

export default function RegisterPage() {
  const user = useUser();
  const navigate = useNavigate();
  const { from, state, invited, login, opened } = useLogin();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function register(event: FormEvent) {
    event.preventDefault();
    if (password !== repeat) return setError("Паролҳо якхела нестанд");
    setBusy(true);
    setError("");
    try {
      await send<User>("POST", "auth/register", { fullName, email, password });
    } catch (reason) {
      setError((reason as Error).message);
      return setBusy(false);
    }
    login(email, password).catch(() => navigate("/login", { state, replace: true }));
  }

  if (user) return <Navigate to={from} replace />;

  return (
    <Entry
      wide
      title="Бақайдгирӣ"
      text={invited ? "Дӯстон шуморо интизоранд" : "Билет харед ва бонус ҷамъ кунед"}
      opened={opened}
      stub={
        <>
          <span className="text-body-md text-text-secondary">Аллакай ҳисоб доред?</span>
          <Link to="/login" state={state} className={dark}>
            Даромадан
          </Link>
        </>
      }
    >
      <form onSubmit={register} noValidate className="flex flex-col gap-lg">
        <div className="grid gap-lg sm:grid-cols-2">
          <Row id="name" label="Ном ва насаб">
            <input
              id="name"
              value={fullName}
              maxLength={150}
              autoComplete="name"
              placeholder="Фарҳод Каримов"
              onChange={(event) => setFullName(event.target.value)}
              className={field}
            />
          </Row>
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
          <NewPassword label="Парол" value={password} change={setPassword} />
          <Row id="repeat" label="Такрори парол">
            <PasswordField
              id="repeat"
              value={repeat}
              change={setRepeat}
              autoComplete="new-password"
            />
          </Row>
        </div>
        {error && (
          <p role="alert" className="text-label-lg text-brand-red">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={white}>
          Эҷод кардани ҳисоб
        </button>
      </form>
    </Entry>
  );
}
