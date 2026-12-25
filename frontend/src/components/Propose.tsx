import { useState, type FormEvent } from "react";
import { send, type Cinema, type Movie, type Screening } from "../api";
import { chip, chosen, other, white } from "../styles";
import { dateOfMoment, dayParts } from "../time";
import Calendar from "./Calendar";
import Dialog from "./Dialog";
import Poster from "./Poster";

export const cleaning = 20;
const step = 30;
const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const pad = (value: number) => String(value).padStart(2, "0");

function timesFor({ opensAt, closesAt }: Cinema, { durationMinutes }: Movie) {
  const opens = minutesOf(opensAt);
  const closes = minutesOf(closesAt);
  const end = closes > opens ? closes : closes === opens ? Infinity : closes + 1440;
  const times = [];
  for (let start = Math.ceil(opens / step) * step; start < 1440; start += step)
    if (start + durationMinutes + cleaning <= end)
      times.push(`${pad(Math.floor(start / 60))}:${pad(start % 60)}`);
  return times;
}

type Props = { movies: Movie[]; cinemas: Cinema[]; close: () => void };

export default function Propose({ movies, cinemas, close }: Props) {
  const [days] = useState(() =>
    Array.from({ length: 30 }, (_, index) =>
      dateOfMoment(new Date(Date.now() + (index + 1) * 86_400_000).toISOString()),
    ),
  );
  const [movie, setMovie] = useState<Movie | null>(null);
  const [cinema, setCinema] = useState(cinemas[0]);
  const [day, setDay] = useState(days[0]);
  const [chosenTime, setChosenTime] = useState("19:00");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const times = movie ? timesFor(cinema, movie) : [];
  const time = times.includes(chosenTime) ? chosenTime : times.at(-1);
  const { weekday, number, month } = dayParts(day);

  async function propose(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await send<Screening>("POST", "screenings", {
        movieId: movie!.id,
        cinemaId: cinema.id,
        startsAt: `${day.split(".").reverse().join("-")}T${time}:00+05:00`,
      });
      setSent(true);
    } catch (reason) {
      setError((reason as Error).message);
    }
    setBusy(false);
  }

  if (sent)
    return (
      <Dialog title="Пешниҳод фиристода шуд" close={close}>
        <p role="status" className="text-body-lg">
          Кинотеатр онро дида мебарояд. Агар қабул кунад, филм дар ин саҳифа пайдо мешавад ва ба
          шумо огоҳӣ меояд.
        </p>
        <form method="dialog">
          <button className={white}>Фаҳмо</button>
        </form>
      </Dialog>
    );

  return (
    <Dialog title="Кадом филмро мехоҳед?" wide close={close}>
      <form onSubmit={propose} className="flex flex-col gap-xl">
        <ul className="grid grid-cols-3 gap-md sm:grid-cols-4 lg:grid-cols-6">
          {movies.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={item === movie}
                aria-label={item.title}
                onClick={() => setMovie(item)}
                className={`aspect-2/3 w-full overflow-hidden rounded-sm border-2 bg-surface-elevated transition-opacity *:text-label-lg ${item === movie ? "border-primary" : `border-border-strong hover:opacity-100 ${movie ? "opacity-45" : ""}`}`}
              >
                <Poster movie={item} />
              </button>
            </li>
          ))}
        </ul>
        {movie && (
          <div className="sticky bottom-0 -mx-lg -mb-lg flex flex-col gap-lg border-t border-border bg-panel p-lg lg:-mx-xl lg:-mb-xl lg:px-xl">
            {cinemas.length > 1 && (
              <div role="group" aria-label="Кинотеатр" className="flex flex-wrap gap-sm">
                {cinemas.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={item === cinema}
                    onClick={() => setCinema(item)}
                    className={`${chip} px-lg ${item === cinema ? chosen : other}`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-md">
              <p aria-live="polite" className="text-title-md">
                {weekday}, {number} {month}
              </p>
              <Calendar days={days} day={day} choose={setDay} />
              {time ? (
                <select
                  aria-label="Соат"
                  value={time}
                  onChange={(event) => setChosenTime(event.target.value)}
                  className="h-11 rounded-sm border border-border-strong bg-surface-elevated px-md text-body-lg tabular-nums"
                >
                  {times.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              ) : (
                <p className="text-label-lg text-brand-red">Филм ба соатҳои корӣ намеғунҷад</p>
              )}
              <button
                type="submit"
                disabled={busy || !time}
                className={`${white} w-full sm:ml-auto sm:w-auto`}
              >
                Фиристодан
              </button>
            </div>
            {error && (
              <p role="alert" className="text-label-lg text-brand-red">
                {error}
              </p>
            )}
          </div>
        )}
      </form>
    </Dialog>
  );
}
