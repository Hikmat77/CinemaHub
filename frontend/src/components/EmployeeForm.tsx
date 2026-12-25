import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { serverNow, send, type Cinema } from "../api";
import { isSuper, roleNames, roleOf, type Employee, type Person } from "../people";
import { dark, field, white } from "../styles";
import { isoOf } from "../time";
import { useUser } from "../user";
import NewPassword from "./NewPassword";
import Row from "./Row";

const simple = ["Manager", "Cashier", "Controller", "BarEmployee"];

type Props = { person: Person | null; employee: Employee | null; cinemas: Cinema[]; back: string };

export default function EmployeeForm({ person, employee, cinemas, back }: Props) {
  const me = useUser()!;
  const navigate = useNavigate();
  const current = person ? roleOf(person) : "";
  const [form, setForm] = useState({
    fullName: employee?.fullName ?? "",
    email: "",
    position: employee?.position ?? "",
    hiredAt: employee?.hiredAt ?? isoOf(new Date(serverNow()).toISOString()),
    role: current,
    cinemaId: String(employee?.cinemaId ?? me.cinemaId ?? ""),
  });
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const allowed = isSuper(me) ? ["Admin", ...simple] : simple;
  const roles = !current || allowed.includes(current) ? allowed : [current, ...allowed];
  const bind = (id: keyof typeof form) => ({
    id,
    value: form[id],
    onChange: (event: { target: { value: string } }) =>
      setForm((old) => ({ ...old, [id]: event.target.value })),
    className: `${field} disabled:opacity-50`,
  });

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!form.hiredAt) return setError("Санаи қабулро интихоб кунед");
    setBusy(true);
    setError("");
    const body = {
      fullName: form.fullName.trim(),
      cinemaId: Number(form.cinemaId),
      position: form.position.trim(),
      hiredAt: form.hiredAt,
    };
    const email = form.email.trim();
    try {
      if (employee) {
        await send("PUT", `employees/${employee.id}`, body);
        if (form.role !== current)
          await send("PATCH", `users/${employee.userId}/role`, { role: form.role });
      } else await send("POST", "employees", { ...body, email, password, role: form.role });
      navigate(employee ? back : `/admin/users?${new URLSearchParams({ search: email })}`);
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-xl">
      <div className="grid items-start gap-xl sm:grid-cols-2">
        <Row id="fullName" label="Ному насаб">
          <input {...bind("fullName")} maxLength={150} autoComplete="off" />
        </Row>
        <Row id="position" label="Вазифа">
          <input {...bind("position")} maxLength={100} />
        </Row>
        {!employee && (
          <>
            <Row id="email" label="Email">
              <input
                {...bind("email")}
                type="email"
                maxLength={256}
                autoComplete="off"
                autoCapitalize="none"
              />
            </Row>
            <NewPassword label="Парол" value={password} change={setPassword} />
          </>
        )}
        <Row id="role" label="Нақш">
          <select {...bind("role")} disabled={person?.id === me.id}>
            {!current && <option value="">Нақшро интихоб кунед</option>}
            {roles.map((role) => (
              <option key={role} value={role}>
                {roleNames[role]}
              </option>
            ))}
          </select>
        </Row>
        <Row id="hiredAt" label="Санаи қабул">
          <input {...bind("hiredAt")} type="date" />
        </Row>
        {isSuper(me) && (
          <Row id="cinemaId" label="Кинотеатр">
            <select {...bind("cinemaId")}>
              <option value="">Кинотеатрро интихоб кунед</option>
              {cinemas.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </Row>
        )}
      </div>
      {error && (
        <p role="alert" className="text-label-lg text-brand-red">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-md">
        <button type="submit" disabled={busy} className={white}>
          Нигоҳ доштан
        </button>
        <Link to={back} className={dark}>
          Бекор
        </Link>
      </div>
    </form>
  );
}
