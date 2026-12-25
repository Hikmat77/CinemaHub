import { useState, type FormEvent } from "react";
import { get, getPage, send, type Movie, type Review, type Ticket as Bought } from "../api";
import { useLoad } from "../load";
import { dateOfMoment } from "../time";
import type { User } from "../user";
import Problem from "./Problem";
import { ReviewText, Ticket } from "./ReviewTicket";

const button = "h-12 rounded-md px-xl text-label-lg disabled:opacity-50";
const white = `${button} bg-primary text-on-primary hover:opacity-90`;
const dark = `${button} border border-border-strong bg-surface-elevated hover:border-text-secondary`;
const red = `${button} bg-brand-red text-on-brand-red hover:opacity-90`;

async function findOwn(movie: Movie, user: User) {
  const tickets = await get<Bought[]>("tickets/my");
  const watched = tickets.some(
    ({ movieTitle, status }) => status === "Used" && movieTitle === movie.title,
  );
  let review: Review | undefined;
  for (let page = 1, total = 1; watched && !review && page <= total; page++) {
    const { items, totalPages } = await getPage<Review>(
      `reviews/movie/${movie.id}?pageNumber=${page}&pageSize=100`,
    );
    review = items.find(({ userId }) => userId === user.id);
    total = totalPages;
  }
  return { watched, review: review ?? null };
}

type FormProps = {
  movieId: number;
  review: Review | null;
  save: (review: Review) => void;
  cancel: () => void;
};

function ReviewForm({ movieId, review, save, cancel }: FormProps) {
  const [score, setScore] = useState(review?.score ?? 0);
  const [text, setText] = useState(review?.text ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const body = { movieId, score, text: text.trim() || null };
    try {
      save(
        review
          ? await send<Review>("PUT", `reviews/${review.id}`, body)
          : await send<Review>("POST", "reviews", body),
      );
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <Ticket score={score}>
      <form onSubmit={submit} className="flex flex-col gap-lg">
        <h3 className="text-title-lg">{review ? "Иваз кардани отзыв" : "Навиштани отзыв"}</h3>
        <fieldset>
          <legend className="mb-sm text-label-lg">Баҳо (аз 1 то 10)</legend>
          <div className="grid grid-cols-5 gap-sm md:grid-cols-10">
            {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => (
              <label
                key={value}
                className={`relative flex h-11 cursor-pointer items-center justify-center rounded-t-md rounded-b-xs border text-label-lg tabular-nums has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${value <= score ? "border-amber bg-amber text-on-amber" : "border-border-strong bg-surface-elevated hover:border-amber"}`}
              >
                <input
                  type="radio"
                  name="score"
                  checked={value === score}
                  onChange={() => {
                    setScore(value);
                    setError("");
                  }}
                  className="sr-only"
                />
                {value}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex flex-col gap-sm text-label-lg">
          Матни отзыв
          <textarea
            rows={4}
            maxLength={1000}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Таассуроти худро нависед (то 1000 ҳарф)"
            className="rounded-sm border border-border bg-background p-md text-body-lg font-normal placeholder:text-text-secondary"
          />
          <span className="text-label-sm text-text-secondary tabular-nums">
            {text.length} / 1000
          </span>
        </label>
        {error && (
          <p role="alert" className="text-label-lg text-brand-red">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-md">
          <button type="submit" disabled={busy} className={white}>
            Фиристодан
          </button>
          {review && (
            <button type="button" disabled={busy} onClick={cancel} className={dark}>
              Бекор кардан
            </button>
          )}
        </div>
      </form>
    </Ticket>
  );
}

type SavedProps = { review: Review; edit: () => void; remove: () => void };

function SavedReview({ review, edit, remove }: SavedProps) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await send<boolean>("DELETE", `reviews/${review.id}`);
      remove();
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <Ticket score={review.score}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-md gap-y-xs">
        <h3 className="text-title-lg">Отзыви шумо</h3>
        <span className="text-label-sm text-text-secondary tabular-nums">
          {dateOfMoment(review.createdAt)}
        </span>
      </div>
      {review.text && <ReviewText text={review.text} />}
      {error && (
        <p role="alert" className="text-label-lg text-brand-red">
          {error}
        </p>
      )}
      {asking && <p className="text-label-lg">Отзывро нест мекунед?</p>}
      <div className="flex flex-wrap gap-md">
        {asking ? (
          <>
            <button type="button" disabled={busy} onClick={confirm} className={red}>
              Ҳа, нест кардан
            </button>
            <button type="button" disabled={busy} onClick={() => setAsking(false)} className={dark}>
              Не
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={edit} className={dark}>
              Иваз кардан
            </button>
            <button type="button" onClick={() => setAsking(true)} className={red}>
              Нест кардан
            </button>
          </>
        )}
      </div>
    </Ticket>
  );
}

type Props = { movie: Movie; user: User | null; changed: () => void };

export default function OwnReview({ movie, user, changed }: Props) {
  const [saved, setSaved] = useState<Review | null>();
  const [editing, setEditing] = useState(false);
  const { data, error, retry } = useLoad(
    async () => (user ? findOwn(movie, user) : { watched: false, review: null }),
    [],
  );

  if (error) return <Problem text={error} retry={retry} />;
  if (!data) return <div aria-hidden className="h-24 animate-pulse rounded-md bg-panel" />;
  if (!data.watched)
    return (
      <div className="flex flex-col gap-xs rounded-md border border-border bg-panel p-lg lg:px-xl">
        <h3 className="text-title-md">Отзыв баста аст</h3>
        <p className="text-body-md text-text-secondary">Отзыв танҳо баъди дидани филм мумкин аст</p>
      </div>
    );

  function update(next: Review | null) {
    setSaved(next);
    setEditing(false);
    changed();
  }

  const review = saved === undefined ? data.review : saved;
  if (review && !editing)
    return (
      <SavedReview review={review} edit={() => setEditing(true)} remove={() => update(null)} />
    );
  return (
    <ReviewForm movieId={movie.id} review={review} save={update} cancel={() => setEditing(false)} />
  );
}
