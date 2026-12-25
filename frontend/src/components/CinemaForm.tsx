import { useState, type FormEvent } from "react";
import { send, type Cinema, type City } from "../api";
import { dark, field, white } from "../styles";
import Confirm from "./Confirm";
import Dialog from "./Dialog";
import Row from "./Row";

type Props = { cinema?: Cinema; cities: City[]; reload: () => void; close: () => void };

export default function CinemaForm({ cinema, cities, reload, close }: Props) {
  const [cityId, setCityId] = useState(String(cinema?.cityId ?? ""));
  const [name, setName] = useState(cinema?.name ?? "");
  const [address, setAddress] = useState(cinema?.address ?? "");
  const [phone, setPhone] = useState(cinema?.phone ?? "");
  const [opens, setOpens] = useState(cinema?.opensAt.slice(0, 5) ?? "");
  const [closes, setCloses] = useState(cinema?.closesAt.slice(0, 5) ?? "");
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await work();
      reload();
      setBusy(false);
      return true;
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!opens || !closes) return setError("Соатҳои кориро нависед");
    const body = {
      cityId: Number(cityId),
      name: name.trim(),
      address: address.trim(),
      phone: phone.trim(),
      opensAt: `${opens}:00`,
      closesAt: `${closes}:00`,
    };
    const saved = await run(() =>
      cinema ? send("PUT", `cinemas/${cinema.id}`, body) : send("POST", "cinemas", body),
    );
    if (saved) close();
  }

  const setActive = (isActive: boolean) =>
    run(() => send("PATCH", `cinemas/${cinema!.id}/active`, { isActive }));

  const texts = [
    { id: "name", label: "Ном", value: name, set: setName, max: 100 },
    { id: "address", label: "Суроға", value: address, set: setAddress, max: 200 },
    { id: "phone", label: "Телефон", value: phone, set: setPhone, max: 20, type: "tel" },
  ];
  const times = [
    { id: "opens", label: "Кушода мешавад", value: opens, set: setOpens },
    { id: "closes", label: "Пӯшида мешавад", value: closes, set: setCloses },
  ];

  return (
    <Dialog title={cinema ? "Таҳрири кинотеатр" : "Кинотеатри нав"} close={close}>
      <form onSubmit={save} noValidate className="flex flex-col gap-lg">
        {cinema && !cinema.isActive && (
          <p role="status" className="text-label-lg text-amber">
            Кинотеатр пӯшида аст
          </p>
        )}
        <div className="grid gap-lg sm:grid-cols-2 sm:*:nth-[n+3]:col-span-2">
          <Row id="city" label="Шаҳр">
            <select
              id="city"
              value={cityId}
              onChange={(event) => setCityId(event.target.value)}
              className={field}
            >
              {!cinema && <option value="">Шаҳрро интихоб кунед</option>}
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </Row>
          {texts.map(({ id, label, value, set, max, type }) => (
            <Row key={id} id={id} label={label}>
              <input
                id={id}
                type={type}
                autoComplete="off"
                maxLength={max}
                value={value}
                onChange={(event) => set(event.target.value)}
                className={field}
              />
            </Row>
          ))}
        </div>
        <div className="grid grid-cols-2 items-end gap-lg">
          {times.map(({ id, label, value, set }) => (
            <Row key={id} id={id} label={label}>
              <input
                id={id}
                type="time"
                value={value}
                onChange={(event) => set(event.target.value)}
                className={field}
              />
            </Row>
          ))}
        </div>
        <p aria-live="polite" className="-mt-xs text-body-md text-text-secondary">
          {opens && opens === closes
            ? "Шабонарӯзӣ кор мекунад"
            : closes && closes < opens
              ? "То рӯзи дигар кор мекунад"
              : "Соатҳои якхела маънои шабонарӯзӣ доранд"}
        </p>
        {error && (
          <p role="alert" className="text-label-lg text-brand-red">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-md *:grow">
          <button type="submit" disabled={busy} className={white}>
            Нигоҳ доштан
          </button>
          {cinema && (
            <button
              type="button"
              disabled={busy}
              onClick={() => (cinema.isActive ? setAsking(true) : setActive(true))}
              className={dark}
            >
              {cinema.isActive ? "Пӯшидани кинотеатр" : "Кушодани кинотеатр"}
            </button>
          )}
        </div>
      </form>
      {asking && (
        <Confirm
          text={`«${cinema!.name}»-ро мепӯшед?`}
          note="Сеанси нав ва фармоиши бар намешавад. Сеансҳо ва билетҳои пештара мемонанд, пул барнамегардад. Сеансҳоро дар «Сеансҳо» алоҳида бекор кунед."
          yes="Пӯшидан"
          run={() => setActive(false)}
          close={() => setAsking(false)}
        />
      )}
    </Dialog>
  );
}
