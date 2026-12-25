import { useState, type FormEvent } from "react";
import { get, getAll, send, type Cinema, type HallInfo, type Movie, type Showtime } from "../api";
import { useLoad } from "../load";
import { field, white } from "../styles";
import { isoOf, timeOf } from "../time";
import Dialog from "./Dialog";
import Problem from "./Problem";
import { cleaning } from "./Propose";
import Row from "./Row";
import { halls } from "./Showtimes";

type Props = {
  cinema: Cinema;
  showtime: Showtime | null;
  date: string;
  saved: (date: string) => void;
  close: () => void;
};
type FieldsProps = Props & { movies: Movie[]; rooms: HallInfo[] };

function Fields({ cinema, showtime, date, saved, movies, rooms }: FieldsProps) {
  const [movieId, setMovieId] = useState(String(showtime?.movieId ?? ""));
  const [hallId, setHallId] = useState(String(showtime?.hallId ?? rooms[0]?.id ?? ""));
  const [day, setDay] = useState(showtime ? isoOf(showtime.startsAt) : date);
  const [time, setTime] = useState(showtime ? timeOf(showtime.startsAt) : "");
  const [price, setPrice] = useState(String(showtime?.basePrice ?? ""));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const movie = movies.find(({ id }) => String(id) === movieId);
  const startsAt = day && time && `${day}T${time}:00+05:00`;
  const end =
    movie &&
    startsAt &&
    timeOf(
      new Date(Date.parse(startsAt) + (movie.durationMinutes + cleaning) * 60_000).toISOString(),
    );

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!startsAt) return setError("Сана ва вақтро интихоб кунед");
    setBusy(true);
    setError("");
    try {
      await send<Showtime>(
        showtime ? "PUT" : "POST",
        showtime ? `showtimes/${showtime.id}` : "showtimes",
        {
          movieId: Number(movieId),
          hallId: Number(hallId),
          startsAt,
          basePrice: Number(price.replace(",", ".")) || 0,
        },
      );
      saved(day);
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-lg">
      <Row id="movie" label="Филм">
        <select
          id="movie"
          value={movieId}
          onChange={(event) => setMovieId(event.target.value)}
          className={field}
        >
          <option value="">Филмро интихоб кунед</option>
          {movies.map(({ id, title }) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
      </Row>
      <Row id="hall" label="Зал">
        <select
          id="hall"
          value={hallId}
          onChange={(event) => setHallId(event.target.value)}
          className={field}
        >
          {rooms.map(({ id, name, type }) => (
            <option key={id} value={id}>
              {name}, {halls[type]}
            </option>
          ))}
        </select>
      </Row>
      <div className="grid grid-cols-2 gap-lg">
        <Row id="day" label="Сана">
          <input
            id="day"
            type="date"
            value={day}
            onChange={(event) => setDay(event.target.value)}
            className={field}
          />
        </Row>
        <Row id="time" label="Оғоз">
          <input
            id="time"
            type="time"
            value={time}
            onChange={(event) => setTime(event.target.value)}
            className={field}
          />
        </Row>
      </div>
      <p aria-live="polite" className="-mt-xs text-body-md text-text-secondary tabular-nums">
        {end
          ? `Зал то ${end} банд мешавад (филм ва ${cleaning} дақиқа тозакунӣ)`
          : `Соатҳои корӣ: ${cinema.opensAt.slice(0, 5)}–${cinema.closesAt.slice(0, 5)}`}
      </p>
      <Row id="price" label="Нархи асосӣ, сомонӣ">
        <input
          id="price"
          inputMode="decimal"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          className={field}
        />
      </Row>
      {error && (
        <p role="alert" className="text-label-lg text-brand-red">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className={white}>
        Нигоҳ доштан
      </button>
    </form>
  );
}

export default function ShowtimeForm(props: Props) {
  const { cinema, showtime, close } = props;
  const { data, error, retry } = useLoad(
    () => Promise.all([getAll<Movie>("movies"), get<HallInfo[]>(`halls/cinema/${cinema.id}`)]),
    [cinema.id],
  );

  return (
    <Dialog title={showtime ? "Таҳрири сеанс" : "Сеанси нав"} close={close}>
      <p className="text-body-md text-text-secondary">{cinema.name}</p>
      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        <div
          role="status"
          aria-label="Бор мешавад"
          className="h-[400px] animate-pulse rounded-md bg-surface-elevated"
        />
      ) : (
        <Fields
          {...props}
          movies={data[0].filter(
            ({ id, status }) => status !== "Finished" || id === showtime?.movieId,
          )}
          rooms={data[1].filter(({ id, isActive }) => isActive || id === showtime?.hallId)}
        />
      )}
    </Dialog>
  );
}
