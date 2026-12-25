import type { ReactNode } from "react";
import { useSearchParams } from "react-router";
import { get, type Cinema } from "../api";
import { useLoad } from "../load";
import { control } from "../styles";
import { useUser } from "../user";
import Problem from "./Problem";

export const waiting = (
  <div
    role="status"
    aria-label="Бор мешавад"
    className="h-[400px] animate-pulse rounded-md bg-panel"
  />
);

type Props = { title: string; children: (cinema: Cinema) => ReactNode };

export default function AdminCinema({ title, children }: Props) {
  const user = useUser()!;
  const [params, setParams] = useSearchParams();
  const { data, error, retry } = useLoad(async () => {
    const cinemas = await get<Cinema[]>("cinemas");
    return user.roles.includes("SuperAdmin")
      ? cinemas
      : cinemas.filter(({ id }) => id === user.cinemaId);
  }, [user.cinemaId]);

  const cinema = data?.find(({ id }) => String(id) === params.get("cinema")) ?? data?.[0];

  return (
    <main className="flex w-full max-w-[1200px] flex-col gap-xl px-lg py-xl lg:px-3xl lg:py-2xl">
      <div className="flex flex-col gap-md sm:flex-row sm:items-center sm:justify-between print:hidden">
        <h1 className="text-display-lg-mobile lg:text-headline-lg">{title}</h1>
        {data && data.length > 1 ? (
          <select
            aria-label="Кинотеатр"
            value={cinema!.id}
            onChange={(event) => {
              const search = new URLSearchParams(params);
              search.set("cinema", event.target.value);
              setParams(search, { replace: true });
            }}
            className={control}
          >
            {data.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        ) : (
          <p className="text-body-lg text-text-secondary">{cinema?.name}</p>
        )}
      </div>
      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        waiting
      ) : cinema ? (
        children(cinema)
      ) : (
        <p className="text-body-lg text-text-secondary">Кинотеатр ёфт нашуд</p>
      )}
    </main>
  );
}
