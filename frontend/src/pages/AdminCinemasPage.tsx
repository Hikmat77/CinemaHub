import { Pencil } from "lucide-react";
import { useState } from "react";
import { get, type Cinema, type City } from "../api";
import { useCity } from "../city";
import { waiting } from "../components/AdminCinema";
import CinemaForm from "../components/CinemaForm";
import NameForm from "../components/NameForm";
import Problem from "../components/Problem";
import { useLoad } from "../load";
import { dark, white } from "../styles";
import { useUser } from "../user";

function Branch({ cinema, edit }: { cinema: Cinema; edit?: () => void }) {
  const { name, address, phone, isActive } = cinema;
  const [opens, closes] = [cinema.opensAt.slice(0, 5), cinema.closesAt.slice(0, 5)];
  return (
    <li
      className={`group relative flex flex-col gap-md py-lg sm:flex-row sm:items-center sm:justify-between sm:gap-xl ${isActive ? "" : "text-text-secondary"}`}
    >
      <div className="flex min-w-0 flex-col gap-xs">
        <h3 className="text-title-md wrap-anywhere">
          {edit ? (
            <button
              type="button"
              onClick={edit}
              className="text-left after:absolute after:inset-0 group-hover:underline"
            >
              <span className="sr-only">Таҳрир: </span>
              {name}
              <Pencil
                size={16}
                aria-hidden
                className="ml-sm inline text-text-secondary group-hover:text-primary"
              />
            </button>
          ) : (
            name
          )}
        </h3>
        <p className="text-body-md wrap-anywhere text-text-secondary">{address}</p>
        <p className="text-body-md wrap-anywhere text-text-secondary tabular-nums">{phone}</p>
      </div>
      <div className="shrink-0 sm:text-right">
        <p className="text-[32px] leading-none font-bold tabular-nums lg:text-[40px]">
          {opens === closes ? "24 соат" : `${opens} – ${closes}`}
        </p>
        {!isActive && <p className="mt-sm text-label-lg text-amber">Пӯшида</p>}
      </div>
    </li>
  );
}

export default function AdminCinemasPage() {
  const user = useUser()!;
  const everywhere = user.roles.includes("SuperAdmin");
  const refreshCities = useCity().retry;
  const { data, error, retry } = useLoad(
    () => Promise.all([get<City[]>("cities"), get<Cinema[]>("cinemas")]),
    [],
  );
  const [cinemaId, setCinemaId] = useState<number | "new">();
  const [cityId, setCityId] = useState<number | "new">();

  const [cities, cinemas] = data ?? [[], []];
  const cinema = cinemas.find(({ id }) => id === cinemaId);
  const city = cities.find(({ id }) => id === cityId);
  const used = cinemas.some((item) => item.cityId === cityId);

  return (
    <main className="flex w-full max-w-[960px] flex-col gap-xl px-lg py-xl lg:px-3xl lg:py-2xl">
      <div className="flex flex-col gap-lg sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <h1 className="text-display-lg-mobile lg:text-headline-lg">Кинотеатрҳо</h1>
        {data && (
          <div className="flex flex-wrap gap-md max-sm:*:grow">
            <button type="button" onClick={() => setCityId("new")} className={dark}>
              Шаҳри нав
            </button>
            {everywhere && (
              <button type="button" onClick={() => setCinemaId("new")} className={white}>
                Кинотеатри нав
              </button>
            )}
          </div>
        )}
      </div>
      {error && <Problem text={error} retry={retry} />}
      {!data && !error && waiting}
      {data && !cities.length && (
        <p role="status" className="text-body-lg text-text-secondary">
          Ҳоло шаҳр нест. Аввал шаҳр илова кунед
        </p>
      )}
      {cities.map(({ id, name }) => {
        const own = cinemas.filter((item) => item.cityId === id);
        return (
          <section key={id} aria-label={name} className="mt-md flex flex-col">
            <div className="flex items-center gap-sm border-b-2 border-seat-free pb-sm">
              <h2 className="min-w-0 text-headline-lg wrap-anywhere">{name}</h2>
              <button
                type="button"
                aria-label={`Таҳрири шаҳр: ${name}`}
                onClick={() => setCityId(id)}
                className="inline-flex size-11 shrink-0 items-center justify-center text-text-secondary hover:text-primary"
              >
                <Pencil size={18} aria-hidden />
              </button>
            </div>
            {own.length ? (
              <ul className="divide-y divide-border">
                {own.map((item) => (
                  <Branch
                    key={item.id}
                    cinema={item}
                    edit={
                      everywhere || item.id === user.cinemaId
                        ? () => setCinemaId(item.id)
                        : undefined
                    }
                  />
                ))}
              </ul>
            ) : (
              <p className="py-lg text-body-lg text-text-secondary">Дар ин шаҳр кинотеатр нест</p>
            )}
          </section>
        );
      })}

      {(cinema || cinemaId === "new") && (
        <CinemaForm
          cinema={cinema}
          cities={cities}
          reload={retry}
          close={() => setCinemaId(undefined)}
        />
      )}
      {(city || cityId === "new") && (
        <NameForm
          path="cities"
          title={city ? "Таҳрири шаҳр" : "Шаҳри нав"}
          item={city}
          note={
            used
              ? "Шаҳр кинотеатр дорад, нест кардан намешавад"
              : "Тамошобинон шаҳрро дарҳол дар рӯйхат мебинанд"
          }
          question={city && !used ? `Шаҳри «${city.name}»-ро нест мекунед?` : undefined}
          reload={() => {
            retry();
            refreshCities();
          }}
          close={() => setCityId(undefined)}
        />
      )}
    </main>
  );
}
