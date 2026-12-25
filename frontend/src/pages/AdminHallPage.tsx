import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import {
  get,
  getAll,
  send,
  type Cinema,
  type HallInfo,
  type HallSeat,
  type Showtime,
} from "../api";
import { waiting } from "../components/AdminCinema";
import HallPlan, { type Brush, type Place } from "../components/HallPlan";
import Problem from "../components/Problem";
import Row from "../components/Row";
import { halls } from "../components/Showtimes";
import { useLoad } from "../load";
import { chip, chosen, dark, field, other, white } from "../styles";
import { useUser } from "../user";

const maxRows = 30;
const maxPerRow = 40;
const keyOf = ({ row, number }: Pick<Place, "row" | "number">) => `${row}-${number}`;
const countOf = (text: string, max: number) =>
  Math.min(max, Math.max(0, Math.trunc(Number(text)) || 0));

type Props = { cinema: Cinema; hall: HallInfo | null; seats: HallSeat[]; used: boolean };

function HallForm({ cinema, hall, seats, used }: Props) {
  const navigate = useNavigate();
  const back = `/admin/halls?cinema=${cinema.id}`;
  const [id, setId] = useState(hall?.id);
  const [name, setName] = useState(hall?.name ?? "");
  const [type, setType] = useState(hall?.type ?? "Standard");
  const [rowsCount, setRowsCount] = useState(String(hall?.rowsCount ?? 8));
  const [seatsPerRow, setSeatsPerRow] = useState(String(hall?.seatsPerRow ?? 12));
  const [marks, setMarks] = useState<Record<string, Place>>(() =>
    Object.fromEntries(seats.map((seat) => [keyOf(seat), seat])),
  );
  const [brush, setBrush] = useState<Brush>("Vip");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const rows = Array.from({ length: countOf(rowsCount, maxRows) }, (_, row) =>
    Array.from({ length: countOf(seatsPerRow, maxPerRow) }, (_, index): Place => {
      const place = { row: row + 1, number: index + 1 };
      return marks[keyOf(place)] ?? { ...place, type: "Standard", isBroken: false };
    }),
  );
  const places = rows.flat();
  const count = (test: (place: Place) => boolean) => places.filter(test).length;

  function paint(painted: Place[]) {
    const next = painted.map((place): [string, Place] => [
      keyOf(place),
      brush === "Broken"
        ? { ...place, isBroken: true }
        : { ...place, type: brush, isBroken: false },
    ]);
    setMarks((old) => ({ ...old, ...Object.fromEntries(next) }));
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const before = new Map(seats.map((seat) => [keyOf(seat), seat.type]));
      const retyped =
        before.size !== places.length ||
        places.some((place) => before.get(keyOf(place)) !== place.type);
      const saved = await send<HallInfo>(id ? "PUT" : "POST", id ? `halls/${id}` : "halls", {
        cinemaId: cinema.id,
        name: name.trim(),
        type,
        rowsCount: Math.trunc(Number(rowsCount)),
        seatsPerRow: Math.trunc(Number(seatsPerRow)),
        vipRows: retyped
          ? rows.flatMap((row, index) =>
              row.every((place) => place.type === "Vip") ? [index + 1] : [],
            )
          : null,
      });
      setId(saved.id);
      const wanted = new Map(places.map((place) => [keyOf(place), place]));
      for (const seat of await get<HallSeat[]>(`seats/hall/${saved.id}`)) {
        const { type, isBroken } = wanted.get(keyOf(seat)) ?? seat;
        if (type !== seat.type || isBroken !== seat.isBroken)
          await send("PATCH", `seats/${seat.id}`, { type, isBroken });
      }
      navigate(back);
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={save}
      noValidate
      className="grid gap-xl lg:grid-cols-[280px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-2xl"
    >
      <div className="flex min-w-0 flex-col gap-xl">
        <Row id="name" label="Ном">
          <input
            id="name"
            value={name}
            maxLength={100}
            onChange={(event) => setName(event.target.value)}
            className={field}
          />
        </Row>
        <div role="group" aria-labelledby="type" className="flex flex-col gap-sm">
          <span id="type" className="text-label-lg">
            Навъи зал
          </span>
          <div className="grid grid-cols-3 gap-sm">
            {Object.entries(halls).map(([key, text]) => (
              <button
                key={key}
                type="button"
                aria-pressed={type === key}
                onClick={() => setType(key as HallInfo["type"])}
                className={`${chip} ${type === key ? chosen : other}`}
              >
                {text}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-sm">
          <div className="grid grid-cols-2 gap-lg">
            <Row id="rows" label="Қаторҳо">
              <input
                id="rows"
                type="number"
                inputMode="numeric"
                min={1}
                max={maxRows}
                value={rowsCount}
                disabled={used}
                onChange={(event) => setRowsCount(event.target.value)}
                className={`${field} disabled:opacity-50`}
              />
            </Row>
            <Row id="perRow" label="Ҷой дар қатор">
              <input
                id="perRow"
                type="number"
                inputMode="numeric"
                min={1}
                max={maxPerRow}
                value={seatsPerRow}
                disabled={used}
                onChange={(event) => setSeatsPerRow(event.target.value)}
                className={`${field} disabled:opacity-50`}
              />
            </Row>
          </div>
          <p className="text-body-md text-text-secondary">
            {used
              ? "Зал сеанс дорад, ҳаҷмаш иваз намешавад"
              : `То ${maxRows} қатор ва ${maxPerRow} ҷой дар қатор`}
          </p>
        </div>
        <dl className="grid grid-cols-[1fr_auto] gap-y-xs text-body-md tabular-nums *:odd:text-text-secondary *:even:text-right">
          <dt>Ҳамагӣ</dt>
          <dd>{places.length} ҷой</dd>
          <dt>VIP</dt>
          <dd>{count((place) => place.type === "Vip")}</dd>
          <dt>Шикаста</dt>
          <dd>{count((place) => place.isBroken)}</dd>
        </dl>
      </div>
      <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <HallPlan rows={rows} brush={brush} setBrush={setBrush} paint={paint} />
      </div>
      <div className="flex flex-col gap-lg">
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
      </div>
    </form>
  );
}

export default function AdminHallPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const own = useUser()!.cinemaId;
  const { data, error, retry } = useLoad(async (): Promise<Props> => {
    const hall = id ? await get<HallInfo>(`halls/${id}`) : null;
    const cinemaId = hall?.cinemaId ?? (Number(params.get("cinema")) || own || 0);
    const [cinema, seats, showtimes] = await Promise.all([
      get<Cinema>(`cinemas/${cinemaId}`),
      hall ? get<HallSeat[]>(`seats/hall/${hall.id}`) : [],
      hall ? getAll<Showtime>(`showtimes?cinemaId=${cinemaId}`) : [],
    ]);
    return { cinema, hall, seats, used: showtimes.some(({ hallId }) => hallId === hall?.id) };
  }, [id]);

  return (
    <main className="flex w-full max-w-[1200px] flex-col gap-xl px-lg py-xl lg:gap-2xl lg:px-3xl lg:py-2xl">
      <div className="flex flex-col gap-xs">
        <h1 className="text-display-lg-mobile lg:text-headline-lg">
          {id ? "Таҳрири зал" : "Зали нав"}
        </h1>
        {data && <p className="text-body-lg text-text-secondary">{data.cinema.name}</p>}
      </div>
      {error ? <Problem text={error} retry={retry} /> : !data ? waiting : <HallForm {...data} />}
    </main>
  );
}
