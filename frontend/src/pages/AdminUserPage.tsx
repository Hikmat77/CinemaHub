import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { get, send, serverNow, type Cinema } from "../api";
import { waiting } from "../components/AdminCinema";
import EmployeeForm from "../components/EmployeeForm";
import Problem from "../components/Problem";
import { useLoad } from "../load";
import { canManage, findEmployee, roleNames, roleOf, setActive, type Person } from "../people";
import { dark } from "../styles";
import { dateOf, dateOfMoment, timeOf } from "../time";
import { useUser } from "../user";

export default function AdminUserPage() {
  const me = useUser()!;
  const { id } = useParams();
  const search = useLocation().state as string | null;
  const back = `/admin/users${search ? `?${search}` : ""}`;
  const { data, error, retry } = useLoad(async () => {
    const person = id ? await get<Person>(`users/${id}`) : null;
    const [employee, cinemas] = await Promise.all([
      person && findEmployee(person),
      get<Cinema[]>("cinemas"),
    ]);
    return { person, employee, cinemas };
  }, [id]);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState("");

  const person = data?.person;
  const employee = data?.employee ?? null;
  const manage = person && canManage(me, person);
  const blocked = person?.bookingBlockedUntil;
  const cinema =
    employee?.cinemaName ??
    (id ? undefined : data?.cinemas.find((item) => item.id === me.cinemaId)?.name);

  async function run(work: Promise<unknown>) {
    setBusy(true);
    setRefusal("");
    try {
      await work;
      retry();
    } catch (reason) {
      setRefusal((reason as Error).message);
    }
    setBusy(false);
  }

  return (
    <main className="flex w-full max-w-[800px] flex-col gap-xl px-lg py-xl lg:gap-2xl lg:px-3xl lg:py-2xl">
      <div className="flex flex-col items-start gap-xs">
        {id && (
          <Link
            to={back}
            className="-mt-md inline-flex h-11 items-center gap-sm text-label-lg text-text-secondary hover:text-primary"
          >
            <ArrowLeft size={18} aria-hidden />
            Корбарон
          </Link>
        )}
        <h1 className="text-display-lg-mobile wrap-anywhere lg:text-headline-lg">
          {id ? (person?.fullName ?? "Корбар") : "Корманди нав"}
        </h1>
        {cinema && <p className="text-body-lg text-text-secondary">{cinema}</p>}
      </div>
      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        waiting
      ) : (
        <>
          {person && (
            <section className="flex flex-col gap-lg">
              <dl className="grid grid-cols-[auto_1fr] gap-x-xl gap-y-sm text-body-lg *:odd:text-text-secondary">
                <dt>Email</dt>
                <dd className="wrap-anywhere">{person.email}</dd>
                <dt>Нақш</dt>
                <dd>{roleNames[roleOf(person)]}</dd>
                {person.birthDate && (
                  <>
                    <dt>Таваллуд</dt>
                    <dd className="tabular-nums">{dateOf(person.birthDate)}</dd>
                  </>
                )}
                <dt>Бақайдгирӣ</dt>
                <dd className="tabular-nums">{dateOfMoment(person.createdAt)}</dd>
                <dt>Ҳолат</dt>
                <dd className={person.isActive ? "text-turquoise" : "text-brand-red"}>
                  {person.isActive ? "Фаъол" : "Масдуд"}
                </dd>
              </dl>
              {blocked && Date.parse(blocked) > serverNow() && (
                <div className="flex flex-wrap items-center gap-x-xl gap-y-md">
                  <p className="text-body-lg text-amber tabular-nums">
                    Брон то {dateOfMoment(blocked)}, {timeOf(blocked)} баста аст
                  </p>
                  {manage && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => run(send("PATCH", `users/${person.id}/unblock-booking`))}
                      className={dark}
                    >
                      Кушодани брон
                    </button>
                  )}
                </div>
              )}
              {refusal && (
                <p role="alert" className="text-label-lg text-brand-red">
                  {refusal}
                </p>
              )}
              {!manage ? (
                <p className="text-body-md text-text-secondary">
                  Маълумоти админро фақат супер-админ иваз мекунад
                </p>
              ) : (
                person.id !== me.id && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => run(setActive(person, !person.isActive))}
                    className={`${dark} self-start`}
                  >
                    {person.isActive ? "Бастани аккаунт" : "Кушодани аккаунт"}
                  </button>
                )
              )}
            </section>
          )}
          {(!person || (manage && employee)) && (
            <EmployeeForm
              key={id}
              person={person ?? null}
              employee={employee}
              cinemas={data.cinemas}
              back={back}
            />
          )}
        </>
      )}
    </main>
  );
}
