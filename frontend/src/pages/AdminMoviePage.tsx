import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { get, send, type Genre, type Movie } from "../api";
import Poster from "../components/Poster";
import Problem from "../components/Problem";
import Row from "../components/Row";
import { useLoad } from "../load";
import { chip, chosen, dark, field, other, white } from "../styles";

const ages = [0, 6, 12, 16, 18];
const isLink = (text: string) => !text.trim() || /^https?:\/\/\S+$/.test(text.trim());

function MovieForm({ movie, genres }: { movie: Movie | null; genres: Genre[] }) {
  const navigate = useNavigate();
  const search = useLocation().state as string | null;
  const back = `/admin/movies${search ? `?${search}` : ""}`;
  const [form, setForm] = useState({
    title: movie?.title ?? "",
    description: movie?.description ?? "",
    posterUrl: movie?.posterUrl ?? "",
    trailerUrl: movie?.trailerUrl ?? "",
    director: movie?.director ?? "",
    language: movie?.language ?? "",
    durationMinutes: String(movie?.durationMinutes ?? ""),
    ageLimit: movie?.ageLimit ?? 0,
    releaseDate: movie?.releaseDate ?? "",
    genreIds: movie?.genres.map(({ id }) => id) ?? [],
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (part: Partial<typeof form>) => setForm((old) => ({ ...old, ...part }));
  const bind = (
    id:
      | "title"
      | "description"
      | "posterUrl"
      | "trailerUrl"
      | "director"
      | "language"
      | "durationMinutes"
      | "releaseDate",
    maxLength?: number,
  ) => ({
    id,
    maxLength,
    value: form[id],
    onChange: (event: { target: { value: string } }) => set({ [id]: event.target.value }),
  });

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!isLink(form.posterUrl)) return setError("Линки постер бо https:// сар шавад");
    if (!isLink(form.trailerUrl)) return setError("Линки трейлер бо https:// сар шавад");
    if (!form.releaseDate) return setError("Санаи баромадро интихоб кунед");
    setBusy(true);
    setError("");
    try {
      await send<Movie>(movie ? "PUT" : "POST", movie ? `movies/${movie.id}` : "movies", {
        ...form,
        title: form.title.trim(),
        language: form.language.trim(),
        description: form.description.trim() || null,
        posterUrl: form.posterUrl.trim() || null,
        trailerUrl: form.trailerUrl.trim() || null,
        director: form.director.trim() || null,
        durationMinutes: Math.trunc(Number(form.durationMinutes)),
      });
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
      className="flex flex-col gap-xl md:flex-row md:items-start md:gap-2xl"
    >
      <div className="aspect-2/3 w-[140px] shrink-0 overflow-hidden rounded-md border border-border-strong md:sticky md:top-2xl md:w-[220px] *:wrap-anywhere">
        <Poster movie={{ ...form, title: form.title.trim() || "Постер" }} />
      </div>
      <div className="flex min-w-0 grow flex-col gap-xl">
        <Row id="title" label="Ном">
          <input {...bind("title", 200)} className={field} />
        </Row>
        <div role="group" aria-labelledby="genres" className="flex flex-col gap-sm">
          <span id="genres" className="text-label-lg">
            Жанрҳо
          </span>
          <div className="flex flex-wrap gap-sm">
            {genres.map(({ id, name }) => {
              const active = form.genreIds.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    set({
                      genreIds: active
                        ? form.genreIds.filter((genre) => genre !== id)
                        : [...form.genreIds, id],
                    })
                  }
                  className={`${chip} px-lg ${active ? chosen : other}`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
        <Row id="description" label="Тавсиф">
          <textarea
            {...bind("description", 2000)}
            rows={5}
            className={`${field} h-auto resize-y py-md`}
          />
        </Row>
        <div className="grid gap-xl sm:grid-cols-2">
          <Row id="durationMinutes" label="Давомнокӣ, дақиқа">
            <input
              {...bind("durationMinutes")}
              type="number"
              inputMode="numeric"
              min={1}
              max={400}
              className={field}
            />
          </Row>
          <Row id="releaseDate" label="Санаи баромад">
            <input {...bind("releaseDate")} type="date" className={field} />
          </Row>
          <Row id="language" label="Забон">
            <input {...bind("language", 50)} className={field} />
          </Row>
          <Row id="director" label="Коргардон">
            <input {...bind("director", 100)} className={field} />
          </Row>
        </div>
        <div role="group" aria-labelledby="age" className="flex flex-col gap-sm">
          <span id="age" className="text-label-lg">
            Маҳдудияти синну сол
          </span>
          <div className="flex flex-wrap gap-sm">
            {ages.map((age) => (
              <button
                key={age}
                type="button"
                aria-pressed={form.ageLimit === age}
                onClick={() => set({ ageLimit: age })}
                className={`${chip} min-w-12 tabular-nums ${form.ageLimit === age ? chosen : other}`}
              >
                {age}+
              </button>
            ))}
          </div>
        </div>
        <Row id="posterUrl" label="Линки постер">
          <input {...bind("posterUrl", 500)} type="url" placeholder="https://" className={field} />
        </Row>
        <Row id="trailerUrl" label="Линки трейлер">
          <input {...bind("trailerUrl", 500)} type="url" placeholder="https://" className={field} />
        </Row>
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

export default function AdminMoviePage() {
  const { id } = useParams();
  const { data, error, retry } = useLoad(
    () => Promise.all([get<Genre[]>("genres"), id ? get<Movie>(`movies/${id}`) : null]),
    [id],
  );

  return (
    <main className="flex w-full max-w-[1000px] flex-col gap-xl px-lg py-xl lg:gap-2xl lg:px-3xl lg:py-2xl">
      <div className="flex flex-col gap-xs">
        <h1 className="text-display-lg-mobile lg:text-headline-lg">
          {id ? "Таҳрири филм" : "Филми нав"}
        </h1>
        {!id && (
          <p className="text-body-md text-text-secondary">
            Филм бо ҳолати «Ба наздикӣ» илова мешавад
          </p>
        )}
      </div>
      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        <div
          role="status"
          aria-label="Бор мешавад"
          className="h-[400px] animate-pulse rounded-md bg-panel"
        />
      ) : (
        <MovieForm key={id} movie={data[1]} genres={data[0]} />
      )}
    </main>
  );
}
