import { Eye, Pencil } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { getPage } from "../api";
import { waiting } from "../components/AdminCinema";
import Confirm from "../components/Confirm";
import Pagination from "../components/Pagination";
import Problem from "../components/Problem";
import SearchField from "../components/SearchField";
import { useLoad } from "../load";
import { canManage, roleNames, roleOf, setActive, type Person } from "../people";
import { action, actionIcon, actionText, control, white } from "../styles";
import { useUser } from "../user";

export default function AdminUsersPage() {
  const me = useUser()!;
  const [params, setParams] = useSearchParams();
  const search = params.get("search") ?? "";
  const role = params.get("role") ?? "";
  const active = params.get("active") ?? "";
  const query = new URLSearchParams({
    search,
    role,
    ...(active && { isActive: active }),
    pageNumber: String(Number(params.get("page")) || 1),
    pageSize: "10",
  });
  const { data, error, loading, retry } = useLoad(
    () => getPage<Person>(`users?${query}`),
    [String(query)],
  );
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState("");

  function filter(name: string, value: string) {
    setParams(
      (old) => {
        const next = new URLSearchParams(old);
        next.delete("page");
        if (value) next.set(name, value);
        else next.delete(name);
        return next;
      },
      { replace: true },
    );
  }

  async function change(person: Person, isActive: boolean) {
    setBusy(true);
    try {
      await setActive(person, isActive);
      retry();
    } catch (reason) {
      setRefusal((reason as Error).message);
    }
    setBusy(false);
  }

  return (
    <main className="flex w-full max-w-[1200px] flex-col gap-xl px-lg py-xl lg:gap-2xl lg:px-3xl lg:py-2xl">
      <div className="flex flex-col gap-lg sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-display-lg-mobile lg:text-headline-lg">Корбарон ва кормандон</h1>
        <Link to="new" state={params.toString()} className={`${white} shrink-0`}>
          Илова кардани корманд
        </Link>
      </div>
      <div className="flex flex-col gap-md md:flex-row md:flex-wrap">
        <SearchField
          value={search}
          placeholder="Ном ё email"
          label="Ҷустуҷӯи корбар"
          maxLength={100}
          search={(text) => filter("search", text)}
        />
        <div className="grid grid-cols-2 gap-md md:flex">
          <select
            aria-label="Нақш"
            value={role}
            onChange={(event) => filter("role", event.target.value)}
            className={control}
          >
            <option value="">Ҳар нақш</option>
            {Object.entries(roleNames).map(([key, name]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </select>
          <select
            aria-label="Ҳолат"
            value={active}
            onChange={(event) => filter("active", event.target.value)}
            className={control}
          >
            <option value="">Ҳар ҳолат</option>
            <option value="true">Фаъол</option>
            <option value="false">Масдуд</option>
          </select>
        </div>
      </div>

      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        waiting
      ) : !data.items.length ? (
        <p role="status" className="text-body-lg text-text-secondary">
          Чунин корбар нест
        </p>
      ) : (
        <div aria-busy={loading} className={`flex flex-col gap-2xl ${loading ? "opacity-50" : ""}`}>
          <table className="w-full text-left max-md:block">
            <thead className="border-b border-border text-label-sm text-text-secondary max-md:sr-only">
              <tr className="*:py-sm *:pr-lg *:font-medium *:last:pr-0">
                <th scope="col">Ном</th>
                <th scope="col">Email</th>
                <th scope="col">Нақш</th>
                <th scope="col">Ҳолат</th>
                <th scope="col">
                  <span className="sr-only">Амалҳо</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-body-md max-md:block">
              {data.items.map((person) => {
                const { id, fullName, email, isActive } = person;
                const own = id === me.id;
                const manage = canManage(me, person);
                const roleName = roleNames[roleOf(person)];
                const color = isActive ? "text-turquoise" : "text-brand-red";
                const status =
                  own || !manage ? (
                    <span className={`text-label-lg ${color}`}>
                      {isActive ? "Фаъол" : "Масдуд"}
                    </span>
                  ) : (
                    <select
                      aria-label={`Ҳолат: ${fullName}`}
                      value={String(isActive)}
                      disabled={busy}
                      onChange={(event) => change(person, event.target.value === "true")}
                      className={`-my-md h-11 max-w-full gap-sm bg-transparent text-label-lg md:my-0 *:bg-panel *:text-primary ${color}`}
                    >
                      <option value="true">Фаъол</option>
                      <option value="false">Масдуд</option>
                    </select>
                  );
                const editable = manage && person.cinemaId;
                const Icon = editable ? Pencil : Eye;
                return (
                  <tr
                    key={id}
                    className="max-md:flex max-md:items-center max-md:gap-md max-md:py-md md:*:py-md md:*:pr-lg md:*:last:pr-0"
                  >
                    <td className="max-md:min-w-0 max-md:grow">
                      <span className="text-label-lg wrap-anywhere">{fullName}</span>
                      <div className="text-text-secondary md:hidden">
                        <span className="block truncate">{email}</span>
                        <span className="flex flex-wrap items-center gap-x-md">
                          {roleName}
                          {status}
                        </span>
                      </div>
                    </td>
                    <td className="wrap-anywhere text-text-secondary max-md:hidden">{email}</td>
                    <td className="max-md:hidden">{roleName}</td>
                    <td className="max-md:hidden">{status}</td>
                    <td>
                      <div className="flex justify-end">
                        <Link to={`${id}`} state={params.toString()} className={action}>
                          <Icon size={18} aria-hidden className={actionIcon} />
                          <span className={actionText}>{editable ? "Таҳрир" : "Дидан"}</span>
                          <span className="sr-only">: {fullName}</span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Pagination total={data.totalPages} onClick={() => scrollTo(0, 0)} />
        </div>
      )}
      {refusal && <Confirm text={refusal} yes="Фаҳмо" no="" close={() => setRefusal("")} />}
    </main>
  );
}
