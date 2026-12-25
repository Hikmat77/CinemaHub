import { useState } from "react";
import { Link } from "react-router";
import { get, getAll, send, type Cinema, type Listing, type Movie } from "../api";
import { useCity } from "../city";
import BuyTicket from "../components/BuyTicket";
import LoginLink from "../components/LoginLink";
import Poster from "../components/Poster";
import Problem from "../components/Problem";
import { notches } from "../components/ReviewTicket";
import { money } from "../components/TicketPaper";
import { useLoad } from "../load";
import { chip, chosen, other, white } from "../styles";
import { dayOf, timeOf } from "../time";
import { useUser } from "../user";

const cheap = 30;
const states = {
  Open: "Дар фурӯш",
  Sold: "Фурӯхташуда",
  Cancelled: "Бекоршуда",
  Expired: "Вақташ гузашт",
};

async function load(cityId: number | undefined, userId: number) {
  const [cinemas, movies, open, mine] = await Promise.all([
    get<Cinema[]>(`cinemas?cityId=${cityId ?? ""}`),
    getAll<Movie>("movies"),
    get<Listing[]>("ticketmarket"),
    get<Listing[]>("ticketmarket/my"),
  ]);
  return {
    movies,
    mine,
    listings: open.filter(
      ({ cinemaId, sellerId }) => sellerId !== userId && cinemas.some(({ id }) => id === cinemaId),
    ),
  };
}

type OfferProps = { listing: Listing; movie?: Movie; buy: () => void };

function Offer({ listing, movie, buy }: OfferProps) {
  const { movieTitle, startsAt, row, number, price, originalPrice } = listing;
  return (
    <article className="flex h-full rounded-md border border-border bg-panel tabular-nums">
      {movie && (
        <div className="hidden w-[120px] shrink-0 overflow-hidden rounded-l-[11px] bg-surface-elevated *:text-label-sm sm:block">
          <div className="relative size-full *:absolute *:inset-0">
            <Poster movie={movie} />
          </div>
        </div>
      )}
      <div className="flex min-w-0 grow flex-col justify-between gap-md p-md sm:p-lg">
        <div>
          <h2 className="line-clamp-2 text-title-md wrap-anywhere lg:text-title-lg">
            {movieTitle}
          </h2>
          <p className="mt-xs text-label-sm text-text-secondary lg:text-body-md">
            {dayOf(startsAt)}, {timeOf(startsAt)}
            <br />
            {listing.cinemaName}, {listing.hallName}
          </p>
        </div>
        <p className="flex flex-wrap items-center gap-sm text-title-md">
          Қатор {row}
          <span className="sr-only">, ҷой</span>
          <span className="flex h-7 min-w-7 items-center justify-center rounded-sm bg-amber px-xs text-label-lg font-bold text-on-amber">
            {number}
          </span>
          {listing.seatType === "Vip" && <span className="text-label-lg">VIP</span>}
        </p>
      </div>
      <div className="relative flex w-[128px] shrink-0 flex-col items-center justify-center gap-lg rounded-r-[11px] border-l-2 border-dashed border-border-strong bg-primary px-md py-lg text-center text-on-primary sm:w-[160px]">
        {notches}
        <p>
          <span className="block text-headline-lg">{price.toLocaleString("ru")}</span>
          <span className="text-label-lg">сомонӣ</span>
          {originalPrice > price && (
            <s className="mt-xs block text-body-md">
              <span className="sr-only">Нархи аслӣ </span>
              {money(originalPrice)}
            </s>
          )}
        </p>
        <button
          type="button"
          onClick={buy}
          aria-label={`Харидан: ${movieTitle}, қатор ${row}, ҷой ${number}`}
          className="h-11 w-full rounded-sm bg-on-primary text-label-lg text-primary hover:opacity-80"
        >
          Харидан
        </button>
      </div>
    </article>
  );
}

function MyListings({ listings, reload }: { listings: Listing[]; reload: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function withdraw(id: number) {
    setBusy(true);
    setError("");
    try {
      await send("DELETE", `ticketmarket/${id}`);
    } catch (reason) {
      setError((reason as Error).message);
    }
    setBusy(false);
    reload();
  }

  return (
    <section className="flex flex-col gap-md">
      <h2 className="text-title-lg lg:text-headline-md">Эълонҳои ман</h2>
      {error && (
        <p role="alert" className="text-label-lg text-brand-red">
          {error}
        </p>
      )}
      {listings.length ? (
        <ul className="flex flex-col divide-y divide-border">
          {listings.map(({ id, movieTitle, startsAt, row, number, price, status }) => (
            <li
              key={id}
              className="flex flex-col gap-x-xl gap-y-md py-lg sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 flex-col">
                <span className="text-title-md wrap-anywhere">{movieTitle}</span>
                <span className="text-body-md text-text-secondary tabular-nums">
                  {dayOf(startsAt)}, {timeOf(startsAt)}, қатор {row}, ҷой {number}
                </span>
              </div>
              <div className="flex shrink-0 items-center justify-between gap-lg">
                <div className="flex flex-col sm:items-end">
                  <span className="text-label-lg tabular-nums">{money(price)}</span>
                  <span
                    className={`text-body-md ${status === "Open" ? "text-amber" : "text-text-secondary"}`}
                  >
                    {states[status]}
                  </span>
                </div>
                {status === "Open" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => withdraw(id)}
                    className={`${chip} ${other} px-lg disabled:opacity-50`}
                  >
                    Аз бозор гирифтан
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-body-md text-text-secondary">Шумо ҳоло билет намефурӯшед.</p>
      )}
      <p className="text-body-md text-text-secondary">
        Барои фурӯхтан билети худро дар{" "}
        <Link to="/tickets" className="text-primary underline underline-offset-4">
          «Билетҳои ман»
        </Link>{" "}
        кушоед.
      </p>
    </section>
  );
}

function Market({ userId }: { userId: number }) {
  const { city } = useCity();
  const [film, setFilm] = useState("");
  const [today, setToday] = useState(false);
  const [low, setLow] = useState(false);
  const [buying, setBuying] = useState<Listing | null>(null);
  const { data, error, retry } = useLoad(() => load(city?.id, userId), [city?.id]);

  if (!data)
    return error ? (
      <Problem text={error} retry={retry} />
    ) : (
      <div
        role="status"
        aria-label="Бор мешавад"
        className="h-[180px] animate-pulse rounded-md bg-panel"
      />
    );

  const films = [...new Set(data.listings.map(({ movieTitle }) => movieTitle))].sort();
  const current = films.includes(film) ? film : "";
  const listings = data.listings.filter(
    ({ movieTitle, startsAt, price }) =>
      (!current || movieTitle === current) &&
      (!today || dayOf(startsAt) === "Имрӯз") &&
      (!low || price <= cheap),
  );

  return (
    <>
      {data.listings.length > 0 && (
        <div className="flex flex-wrap gap-sm">
          <select
            aria-label="Филм"
            value={current}
            onChange={(event) => setFilm(event.target.value)}
            className="h-11 max-w-full min-w-0 rounded-sm border border-border-strong bg-surface-elevated px-md text-label-lg"
          >
            <option value="">Ҳамаи филмҳо</option>
            {films.map((title) => (
              <option key={title}>{title}</option>
            ))}
          </select>
          <button
            type="button"
            aria-pressed={today}
            onClick={() => setToday(!today)}
            className={`${chip} ${today ? chosen : other} px-lg`}
          >
            Имрӯз
          </button>
          <button
            type="button"
            aria-pressed={low}
            onClick={() => setLow(!low)}
            className={`${chip} ${low ? chosen : other} px-lg`}
          >
            То {cheap} сомонӣ
          </button>
        </div>
      )}
      {error && <Problem text={error} retry={retry} />}
      {listings.length ? (
        <ul className="grid gap-md lg:grid-cols-2 lg:gap-xl">
          {listings.map((listing) => (
            <li key={listing.id} className="min-w-0">
              <Offer
                listing={listing}
                movie={data.movies.find(({ title }) => title === listing.movieTitle)}
                buy={() => setBuying(listing)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="text-title-lg">
          {data.listings.length ? "Чунин билет нест" : "Дар ин шаҳр ҳоло билет нест"}
        </p>
      )}
      <MyListings listings={data.mine} reload={retry} />
      {buying && <BuyTicket listing={buying} done={retry} close={() => setBuying(null)} />}
    </>
  );
}

export default function MarketPage() {
  const user = useUser();
  return (
    <main className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col gap-xl px-lg py-2xl lg:gap-2xl lg:px-2xl lg:py-3xl">
      <div className="flex flex-col gap-sm">
        <h1 className="text-display-lg-mobile lg:text-display-lg">Бозори билет</h1>
        <p className="max-w-[600px] text-body-lg text-text-secondary">
          Билетҳои аслӣ аз тамошобинони дигар. Касе аз нархи худаш додааш қиматтар фурӯхта
          наметавонад.
        </p>
      </div>
      {user && <Market key={user.id} userId={user.id} />}
      {user === null && (
        <div className="flex flex-col items-start gap-lg">
          <p className="text-title-lg">Барои дидани билетҳо ворид шавед</p>
          <LoginLink className={white}>Даромадан</LoginLink>
        </div>
      )}
    </main>
  );
}
