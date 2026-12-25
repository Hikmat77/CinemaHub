import { Check } from "lucide-react";
import { useState } from "react";
import { getShowtimes, type Movie, type Showtime } from "../api";
import { useCity } from "../city";
import { useLoad } from "../load";
import { chosen, other } from "../styles";
import { dateOfMoment, timeOf } from "../time";
import Dialog from "./Dialog";
import Filters from "./Filters";
import Poster from "./Poster";
import Problem from "./Problem";
import { halls, priceOf } from "./Showtimes";

type Props = {
  movies: Movie[];
  taken: number[];
  busy: boolean;
  error: string;
  add: (showtimeId: number) => void;
  close: () => void;
};

export default function OptionPicker({ movies, taken, busy, error, add, close }: Props) {
  const { city } = useCity();
  const [chosenDay, setChosenDay] = useState("");
  const [cinema, setCinema] = useState("");
  const { data, error: failure, retry } = useLoad(() => getShowtimes(city?.id), [city?.id]);

  const all = data ?? [];
  const cinemas = [...new Set(all.map(({ cinemaName }) => cinemaName))].sort();
  const showtimes = all.filter(({ cinemaName }) => !cinema || cinemaName === cinema);
  const days = [...new Set(showtimes.map(({ startsAt }) => dateOfMoment(startsAt)))];
  const day = days.includes(chosenDay) ? chosenDay : days[0];
  const films = new Map<number, Showtime[]>();
  for (const showtime of showtimes)
    if (dateOfMoment(showtime.startsAt) === day)
      films.set(showtime.movieId, [...(films.get(showtime.movieId) ?? []), showtime]);

  return (
    <Dialog title="Сеансро интихоб кунед" wide close={close}>
      {error && (
        <p role="alert" className="text-label-lg text-brand-red">
          {error}
        </p>
      )}
      {failure ? (
        <Problem text={failure} retry={retry} />
      ) : !data ? (
        <div
          role="status"
          aria-label="Бор мешавад"
          className="h-64 animate-pulse rounded-md bg-surface-elevated"
        />
      ) : !day ? (
        <p className="text-body-lg text-text-secondary">Дар ин шаҳр ҳоло сеанс нест.</p>
      ) : (
        <>
          <Filters
            days={days}
            day={day}
            chooseDay={setChosenDay}
            cinemas={cinemas}
            cinema={cinema}
            chooseCinema={setCinema}
          />
          <ul className="flex flex-col divide-y divide-border">
            {[...films].map(([movieId, own]) => {
              const movie = movies.find(({ id }) => id === movieId);
              return (
                <li key={movieId} className="flex gap-lg py-lg">
                  <span className="hidden aspect-2/3 w-20 shrink-0 self-start overflow-hidden rounded-sm bg-surface-elevated *:p-xs *:text-label-sm sm:block">
                    {movie && <Poster movie={movie} />}
                  </span>
                  <div className="flex min-w-0 grow flex-col gap-md">
                    <h3 className="text-title-md wrap-anywhere">{own[0].movieTitle}</h3>
                    <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-sm">
                      {own.map((showtime) => {
                        const added = taken.includes(showtime.id);
                        return (
                          <li key={showtime.id}>
                            <button
                              type="button"
                              aria-pressed={added}
                              disabled={busy || added}
                              onClick={() => add(showtime.id)}
                              className={`flex size-full flex-col gap-0.5 rounded-sm border p-md text-left ${added ? chosen : other}`}
                            >
                              <span className="flex items-center justify-between text-title-md tabular-nums">
                                {timeOf(showtime.startsAt)}
                                {added && <Check size={18} aria-hidden />}
                              </span>
                              <span className="text-label-sm">{showtime.cinemaName}</span>
                              <span className="text-label-sm">
                                {halls[showtime.hallType]}, {priceOf(showtime)} сомонӣ
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Dialog>
  );
}
