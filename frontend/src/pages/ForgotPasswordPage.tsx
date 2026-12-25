import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { send } from "../api";
import Entry from "../components/Entry";
import NewPassword from "../components/NewPassword";
import Row from "../components/Row";
import { useLogin } from "../login";
import { dark, field, quiet, white } from "../styles";
import { useUser } from "../user";

export default function ForgotPasswordPage() {
  const user = useUser();
  const navigate = useNavigate();
  const { from, state, login, opened } = useLogin();
  const sentTo: string | undefined = state?.email;
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [again, setAgain] = useState(false);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    setAgain(false);
    try {
      await action();
    } catch (reason) {
      setError((reason as Error).message);
    }
    setBusy(false);
  }

  const ask = (address: string) =>
    send<boolean>("POST", "auth/forgot-password", { email: address });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!sentTo)
      return run(async () => {
        const address = email.trim();
        await ask(address);
        navigate("/forgot-password", { state: { ...state, email: address } });
      });
    run(async () => {
      await send<boolean>("POST", "auth/reset-password", {
        email: sentTo,
        token,
        newPassword: password,
      });
      await login(sentTo, password).catch(() =>
        navigate("/login", { state: { from }, replace: true }),
      );
    });
  }

  if (user) return <Navigate to={from} replace />;

  return (
    <Entry
      title={sentTo ? "Пароли нав" : "Паролро фаромӯш кардед?"}
      text={
        sentTo
          ? `Агар ҳисоби ${sentTo} бошад, ба почта рамз меояд. Он 1 соат кор мекунад.`
          : "Мо ба почтаи шумо рамзи барқарорсозӣ мефиристем"
      }
      opened={opened}
      stub={
        sentTo ? (
          <>
            <span role="status" className="text-body-md text-text-secondary">
              {again ? "Аз нав фиристодем" : "Рамз наомад?"}
            </span>
            <button
              type="button"
              disabled={busy}
              onClick={() => run(() => ask(sentTo).then(() => setAgain(true)))}
              className={dark}
            >
              Аз нав
            </button>
          </>
        ) : (
          <>
            <span className="text-body-md text-text-secondary">Парол ба ёд омад?</span>
            <Link to="/login" state={state} className={dark}>
              Даромадан
            </Link>
          </>
        )
      }
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-lg">
        {sentTo ? (
          <>
            <Row
              id="token"
              label="Рамзи барқарорсозӣ"
              link={
                <Link to="/forgot-password" state={{ from }} className={quiet}>
                  Email-и дигар
                </Link>
              }
            >
              <input
                id="token"
                autoFocus
                value={token}
                autoComplete="one-time-code"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Аз мактуб нусха гиред"
                onChange={(event) => setToken(event.target.value)}
                className={field}
              />
            </Row>
            <NewPassword label="Пароли нав" value={password} change={setPassword} />
          </>
        ) : (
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
        )}
        {error && (
          <p role="alert" className="text-label-lg text-brand-red">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy || !!opened} className={white}>
          {sentTo ? "Иваз кардани парол" : "Фиристодани рамз"}
        </button>
      </form>
    </Entry>
  );
}
