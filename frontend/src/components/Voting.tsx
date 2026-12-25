import { Check, Plus, X } from "lucide-react";
import type { Movie, Room, RoomOption, Showtime } from "../api";
import { dayOf, timeOf } from "../time";
import Poster from "./Poster";
import { halls, priceOf } from "./Showtimes";

type OptionProps = {
  option: RoomOption;
  movie?: Movie;
  showtime?: Showtime;
  share: number;
  mine: boolean;
  leads: boolean;
  open: boolean;
  vote?: () => void;
  remove?: () => void;
};

function Option(props: OptionProps) {
  const { option, movie, showtime, share, mine, leads, open, vote, remove } = props;
  const { movieTitle, startsAt, cinemaName, hallName, votes } = option;
  const when = `${dayOf(startsAt)}, ${timeOf(startsAt)}`;
  const poster = movie ? (
    <Poster movie={movie} />
  ) : (
    <span className="flex size-full items-center justify-center p-md text-title-lg">
      {movieTitle}
    </span>
  );
  return (
    <li className="relative flex flex-col gap-md">
      <button
        type="button"
        aria-pressed={mine}
        aria-label={`${movieTitle}, ${when}: ${votes} овоз`}
        disabled={!vote || !open}
        onClick={vote}
        className={`group relative aspect-2/3 w-full overflow-hidden rounded-md border-2 bg-surface-elevated ${mine ? "border-primary" : "border-border-strong enabled:hover:border-text-secondary"}`}
      >
        <span className="absolute inset-0 brightness-[0.4] grayscale transition-[filter] duration-300 group-enabled:group-hover:brightness-[0.6]">
          {poster}
        </span>
        <span
          className="absolute inset-0 bg-brand-red/30 transition-[clip-path] duration-700 ease-out motion-reduce:transition-none"
          style={{ clipPath: `inset(${100 - share * 100}% 0 0)` }}
        >
          {poster}
        </span>
        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-linear-to-t from-background to-transparent p-md pt-3xl">
          <span className="flex items-baseline gap-xs">
            <span className="text-display-lg tabular-nums">{votes}</span>
            <span className="text-label-lg">овоз</span>
          </span>
          {mine && (
            <span className="mb-sm flex size-7 items-center justify-center rounded-full bg-primary text-on-primary">
              <Check size={18} aria-hidden />
            </span>
          )}
        </span>
        {leads && (
          <span className="absolute top-md left-md rounded-xs bg-brand-red px-sm py-xs text-label-sm text-on-brand-red">
            Пеш аст
          </span>
        )}
      </button>
      {remove && (
        <button
          type="button"
          aria-label={`Нест кардан: ${movieTitle}, ${when}`}
          onClick={remove}
          className="absolute top-sm right-sm flex size-11 items-center justify-center rounded-full bg-background/70 hover:bg-background"
        >
          <X size={18} />
        </button>
      )}
      <div className="flex flex-col gap-0.5">
        <h3 className="text-title-md wrap-anywhere">{movieTitle}</h3>
        <p className="text-label-lg tabular-nums">{when}</p>
        <p className="text-body-md text-text-secondary">
          {cinemaName}, {hallName}
        </p>
        {!open ? (
          <p className="text-label-lg text-brand-red">Ин сеанс дигар дастрас нест</p>
        ) : (
          showtime && (
            <p className="text-body-md text-text-secondary tabular-nums">
              {halls[showtime.hallType]}, {priceOf(showtime)} сомонӣ
            </p>
          )
        )}
      </div>
    </li>
  );
}

type Props = {
  room: Room;
  movies: Movie[];
  showtimes: Showtime[];
  leader?: RoomOption;
  isOpen: (option: RoomOption) => boolean;
  owner: boolean;
  vote: (option: RoomOption) => void;
  remove: (option: RoomOption) => void;
  add: () => void;
};

export const maxOptions = 10;

export default function Voting(props: Props) {
  const { room, movies, showtimes, leader, isOpen, owner, vote, remove, add } = props;
  const { options, members, myVoteOptionId, status } = room;
  const voting = status === "Voting";
  return (
    <section className="flex flex-col gap-lg">
      <div className="flex flex-wrap items-baseline justify-between gap-x-lg gap-y-xs">
        <h2 className="text-title-lg lg:text-headline-md">Кадом филмро мебинем?</h2>
        <p className="text-body-md">
          {options.length
            ? "Барои овоз додан постерро пахш кунед. Интихобро иваз кардан мумкин аст."
            : "Сеансҳоро илова кунед, баъд овоз диҳед."}
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-x-lg gap-y-xl md:grid-cols-4 lg:grid-cols-5 lg:gap-x-xl">
        {options.map((option) => (
          <Option
            key={option.id}
            option={option}
            movie={movies.find(({ title }) => title === option.movieTitle)}
            showtime={showtimes.find(({ id }) => id === option.showtimeId)}
            share={option.votes / members.length}
            mine={option.id === myVoteOptionId}
            leads={option === leader && option.votes > 0}
            open={isOpen(option)}
            vote={voting ? () => option.id !== myVoteOptionId && vote(option) : undefined}
            remove={voting && owner ? () => remove(option) : undefined}
          />
        ))}
        {voting && options.length < maxOptions && (
          <li>
            <button
              type="button"
              onClick={add}
              className="flex aspect-2/3 w-full flex-col items-center justify-center gap-md rounded-md border-2 border-dashed border-border-strong bg-background/40 p-md text-label-lg hover:border-primary"
            >
              <Plus size={32} aria-hidden />
              Илова кардани сеанс
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}
