import { Search } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router";
import { get, getPage, type Genre, type Movie } from "../api";
import FilmCard from "../components/FilmCard";
import Pagination from "../components/Pagination";
import Problem from "../components/Problem";
import { useLoad } from "../load";
import { chip, chosen, other } from "../styles";

const grid = "grid grid-cols-2 gap-md md:grid-cols-4 lg:gap-xl";

const tabs = [
  { value: "", title: "Ҳоло дар кино" },
  { value: "soon", title: "Ба наздикӣ" },
];

export default function MoviesPage() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "soon" ? "soon" : "";
  const genre = params.get("genre") ?? "";
  const search = params.get("search") ?? "";
  const page = params.get("page") ?? "1";

  const query = new URLSearchParams({
    status: tab ? "ComingSoon" : "NowShowing",
    genreId: genre,
    search,
    pageNumber: page,
    pageSize: "8",
  }).toString();
  const {
    data: result,
    error,
    loading,
    retry,
  } = useLoad(() => getPage<Movie>(`movies?${query}`), [query]);
  const { data: genres, retry: retryGenres } = useLoad(() => get<Genre[]>("genres"), []);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef(0);

  useEffect(() => {
    if (!timer.current && input.current!.value.trim() !== search) input.current!.value = search;
  }, [search]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function change(key: string, value: string) {
    clearTimeout(timer.current);
    timer.current = 0;
    const next = new URLSearchParams(window.location.search);
    next.set("search", input.current!.value.trim());
    next.set(key, value);
    next.delete("page");
    for (const [name, text] of [...next]) if (!text) next.delete(name);
    setParams(next, { replace: key === "search" });
  }

  function type() {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => change("search", input.current!.value.trim()), 300);
  }

  return (
    <main className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col gap-xl px-lg py-xl lg:gap-2xl lg:px-2xl lg:py-2xl">
      <div className="flex flex-col gap-xl md:flex-row md:items-center md:justify-between">
        <h1 className="text-display-lg-mobile lg:text-headline-lg">Филмҳо</h1>
        <div className="relative md:w-[360px]">
          <Search
            size={20}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-lg -translate-y-1/2 text-text-secondary"
          />
          <input
            ref={input}
            type="search"
            defaultValue={search}
            onChange={type}
            maxLength={200}
            placeholder="Номи филм"
            aria-label="Номи филм"
            className="h-12 w-full rounded-sm border border-border bg-panel pr-lg pl-3xl text-body-lg placeholder:text-text-secondary"
          />
        </div>
      </div>

      <div className="flex flex-col gap-lg">
        <div className="flex gap-xl border-b border-border lg:gap-2xl">
          {tabs.map(({ value, title }) => (
            <button
              key={value}
              type="button"
              aria-pressed={tab === value}
              onClick={() => change("tab", value)}
              className={`-mb-px h-11 border-b-2 text-label-lg ${tab === value ? "border-brand-red" : "border-transparent text-text-secondary hover:text-on-background"}`}
            >
              {title}
            </button>
          ))}
        </div>
        <div
          role="group"
          aria-label="Жанр"
          className="-mx-lg flex min-h-13 gap-sm overflow-x-auto px-lg py-xs md:mx-0 md:flex-wrap md:px-0"
        >
          {genres?.map(({ id, name }) => {
            const active = genre === String(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => change("genre", active ? "" : String(id))}
                className={`${chip} px-lg ${active ? chosen : other}`}
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>

      {error ? (
        <Problem
          text={error}
          retry={() => {
            retry();
            if (!genres) retryGenres();
          }}
        />
      ) : !result ? (
        <div role="status" aria-label="Бор мешавад" className={grid}>
          {[1, 2, 3, 4].map((key) => (
            <div key={key} className="aspect-1/2 animate-pulse rounded-md bg-panel" />
          ))}
        </div>
      ) : (
        <section
          aria-busy={loading}
          className={`flex flex-col gap-2xl ${loading ? "opacity-50" : ""}`}
        >
          <h2 className="sr-only">{tabs.find(({ value }) => value === tab)!.title}</h2>
          {result.items.length ? (
            <ul className={grid}>
              {result.items.map((movie) => (
                <li key={movie.id}>
                  <FilmCard movie={movie} />
                </li>
              ))}
            </ul>
          ) : (
            <div
              role="status"
              className="flex w-full max-w-[360px] flex-col items-start gap-lg rounded-md border border-border bg-panel p-xl"
            >
              <p className="text-title-md">Чунин филм нест</p>
              <Link
                to={tab && (search || genre) ? "/movies?tab=soon" : "/movies"}
                className="inline-flex h-12 items-center rounded-md border border-border-strong bg-surface-elevated px-xl text-label-lg hover:border-text-secondary"
              >
                Ҳамаи филмҳо
              </Link>
            </div>
          )}
          <Pagination total={result.totalPages} onClick={() => scrollTo(0, 0)} />
        </section>
      )}
    </main>
  );
}
