import { Film, Pencil } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { getPage, send, type Movie } from "../api";
import Confirm from "../components/Confirm";
import Pagination from "../components/Pagination";
import Poster, { posterOf } from "../components/Poster";
import Problem from "../components/Problem";
import SearchField from "../components/SearchField";
import SwipeButton from "../components/SwipeButton";
import { useLoad } from "../load";
import { action, actionIcon, actionText, dark, sliding, swipeRow, white } from "../styles";
import { useSwipe } from "../swipe";

const states = {
  NowShowing: { name: "Ҳоло дар кино", color: "text-turquoise" },
  ComingSoon: { name: "Ба наздикӣ", color: "text-amber" },
  Finished: { name: "Тамомшуда", color: "text-text-secondary" },
};

export default function AdminMoviesPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get("search") ?? "";
  const page = Number(params.get("page")) || 1;
  const query = new URLSearchParams({ search, pageNumber: String(page), pageSize: "10" });
  const { data, error, loading, retry } = useLoad(
    () => getPage<Movie>(`movies?${query}`),
    [String(query)],
  );
  const swipe = useSwipe();
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<{ text: string; movie: Movie } | null>(null);
  const [removing, setRemoving] = useState<Movie | null>(null);

  async function change(movie: Movie, status?: string) {
    if (busy) return swipe.close();
    setBusy(true);
    try {
      if (status) await send("PATCH", `movies/${movie.id}/status`, { status });
      else await send("DELETE", `movies/${movie.id}`);
      if (!status && data!.items.length === 1 && page > 1)
        setParams({ ...(search && { search }), page: String(page - 1) }, { replace: true });
      else retry();
    } catch (reason) {
      setRefusal({ text: (reason as Error).message, movie });
      swipe.close();
    }
    setBusy(false);
  }

  return (
    <main className="flex w-full max-w-[1200px] flex-col gap-xl px-lg py-xl lg:gap-2xl lg:px-3xl lg:py-2xl">
      <div className="flex flex-col gap-lg sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-display-lg-mobile lg:text-headline-lg">Филмҳо</h1>
        <div className="flex flex-wrap gap-md max-sm:*:grow">
          <Link to="genres" className={dark}>
            Жанрҳо
          </Link>
          <Link to="new" state={params.toString()} className={white}>
            Илова кардани филм
          </Link>
        </div>
      </div>
      <SearchField
        value={search}
        placeholder="Номи филм"
        label="Ҷустуҷӯи филм"
        maxLength={200}
        search={(text) => setParams(text ? { search: text } : {}, { replace: true })}
      />

      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        <div
          role="status"
          aria-label="Бор мешавад"
          className="h-[400px] animate-pulse rounded-md bg-panel"
        />
      ) : !data.items.length ? (
        <p role="status" className="text-body-lg text-text-secondary">
          Чунин филм нест
        </p>
      ) : (
        <div aria-busy={loading} className={`flex flex-col gap-2xl ${loading ? "opacity-50" : ""}`}>
          <p className="-mb-lg text-body-md text-text-secondary">
            Барои нест кардан филмро ба чап кашед. Бори дуюм кашед, бе пурсиш нест мешавад
          </p>
          <table className="w-full text-left max-md:block">
            <thead className="border-b border-border text-label-sm text-text-secondary max-md:sr-only">
              <tr className="*:py-sm *:pr-lg *:font-medium *:last:pr-0">
                <th scope="col">Филм</th>
                <th scope="col" className="hidden lg:table-cell">
                  Жанр
                </th>
                <th scope="col" className="hidden lg:table-cell">
                  Давомнокӣ
                </th>
                <th scope="col">Ҳолат</th>
                <th scope="col">
                  <span className="sr-only">Амалҳо</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-body-md max-md:block">
              {data.items.map((movie) => {
                const genres = movie.genres.map(({ name }) => name).join(", ");
                const time = `${movie.durationMinutes}\u00a0дақ`;
                const status = (
                  <select
                    aria-label={`Ҳолат: ${movie.title}`}
                    value={movie.status}
                    disabled={busy}
                    onChange={(event) => change(movie, event.target.value)}
                    className={`-my-md h-11 max-w-full gap-sm bg-transparent text-label-lg md:my-0 *:bg-panel *:text-primary ${states[movie.status].color}`}
                  >
                    {Object.entries(states).map(([value, { name }]) => (
                      <option key={value} value={value}>
                        {name}
                      </option>
                    ))}
                  </select>
                );
                return (
                  <tr
                    key={movie.id}
                    {...swipe.bind(movie.id, () => change(movie))}
                    className={swipeRow}
                  >
                    <td className={`max-md:min-w-0 max-md:grow ${sliding}`}>
                      <div className="flex items-center gap-md">
                        <span className="aspect-2/3 w-11 shrink-0 overflow-hidden rounded-xs border border-border *:text-[0px]">
                          {posterOf(movie) ? (
                            <Poster movie={movie} />
                          ) : (
                            <Film
                              size={18}
                              aria-hidden
                              className="m-auto h-full text-text-secondary"
                            />
                          )}
                        </span>
                        <span className="min-w-0 wrap-anywhere">
                          <span className="text-label-lg">{movie.title}</span>
                          <span className="block text-label-sm text-text-secondary lg:hidden">
                            {genres}, {time}
                          </span>
                          <span className="block md:hidden">{status}</span>
                        </span>
                      </div>
                    </td>
                    <td className="hidden text-text-secondary lg:table-cell">{genres}</td>
                    <td className="hidden whitespace-nowrap tabular-nums lg:table-cell">{time}</td>
                    <td className="max-md:hidden">{status}</td>
                    <td>
                      <div className={`flex justify-end ${sliding}`}>
                        <Link to={`${movie.id}`} state={params.toString()} className={action}>
                          <Pencil size={18} aria-hidden className={actionIcon} />
                          <span className={actionText}>Таҳрир</span>
                          <span className="sr-only">: {movie.title}</span>
                        </Link>
                      </div>
                      <SwipeButton
                        swipe={swipe}
                        id={movie.id}
                        text="Нест кардан"
                        name={movie.title}
                        busy={busy}
                        run={() => setRemoving(movie)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Pagination total={data.totalPages} onClick={() => scrollTo(0, 0)} />
        </div>
      )}

      {removing && (
        <Confirm
          text={`Филми «${removing.title}»-ро нест мекунед?`}
          note="Отзывҳои он ҳам нест мешаванд. Баргардонидан намешавад."
          yes="Нест кардан"
          run={() => change(removing)}
          close={() => setRemoving(null)}
        />
      )}
      {refusal &&
        (refusal.text.startsWith("Филм сеанс") && refusal.movie.status !== "Finished" ? (
          <Confirm
            text={refusal.text}
            note="Агар намоиш тамом шуда бошад, филмро аз саҳифаи «Филмҳо» гиред. Сеансҳо ва билетҳо мемонанд."
            yes="Тамомшуда кардан"
            no="Пӯшидан"
            run={() => change(refusal.movie, "Finished")}
            close={() => setRefusal(null)}
          />
        ) : (
          <Confirm text={refusal.text} yes="Фаҳмо" no="" close={() => setRefusal(null)} />
        ))}
    </main>
  );
}
