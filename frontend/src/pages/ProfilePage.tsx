import { Ticket } from "lucide-react";
import { Link, Navigate } from "react-router";
import Bonuses from "../components/Bonuses";
import { white } from "../styles";
import { useUser } from "../user";

export default function ProfilePage() {
  const user = useUser();
  if (user === null) return <Navigate to="/login" state={{ from: "/profile" }} replace />;

  return (
    <main className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col gap-xl px-lg py-2xl lg:gap-2xl lg:px-2xl lg:py-3xl">
      <h1 className="text-display-lg-mobile lg:text-display-lg">Профил</h1>
      {user && (
        <div className="grid items-start gap-2xl lg:grid-cols-[384px_1fr] lg:gap-4xl">
          <div className="flex flex-col gap-lg">
            <Bonuses />
            <Link to="/tickets" className={`${white} max-w-[420px]`}>
              <Ticket size={20} aria-hidden />
              Билетҳои ман
            </Link>
          </div>
          <section className="flex min-w-0 flex-col gap-md">
            <h2 className="text-title-lg lg:text-headline-md">Маълумоти шахсӣ</h2>
            <dl className="divide-y divide-border border-y border-border *:flex *:flex-col *:gap-x-xl *:py-lg *:sm:flex-row *:sm:justify-between [&_dd]:min-w-0 [&_dd]:text-title-md [&_dd]:wrap-anywhere [&_dt]:shrink-0 [&_dt]:text-text-secondary">
              <div>
                <dt>Ном ва насаб</dt>
                <dd>{user.fullName}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{user.email}</dd>
              </div>
            </dl>
          </section>
        </div>
      )}
    </main>
  );
}
