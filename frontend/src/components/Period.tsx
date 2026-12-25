import type { ReactNode } from "react";
import { useSearchParams } from "react-router";
import { get, type Cinema } from "../api";
import { useLoad } from "../load";
import { isSuper } from "../people";
import { control } from "../styles";
import { useUser } from "../user";

export function useFilter() {
  const [params, setParams] = useSearchParams();
  function filter(changes: Record<string, string>) {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    setParams(next, { replace: true });
  }
  return { params, filter };
}

export function CinemaFilter() {
  const all = isSuper(useUser()!);
  const { params, filter } = useFilter();
  const { data } = useLoad(async () => (all ? get<Cinema[]>("cinemas") : []), [all]);
  if (!data?.length) return null;
  return (
    <select
      aria-label="Кинотеатр"
      value={params.get("cinema") ?? ""}
      onChange={(event) => filter({ cinema: event.target.value })}
      className={`${control} max-sm:w-full`}
    >
      <option value="">Ҳамаи кинотеатрҳо</option>
      {data.map(({ id, name }) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </select>
  );
}

type Props = { from: string; to: string; children?: ReactNode };

export default function Period({ from, to, children }: Props) {
  const { filter } = useFilter();
  const dates = [
    { name: "from", label: "Аз", value: from },
    { name: "to", label: "То", value: to },
  ];
  return (
    <div className="flex flex-wrap items-end gap-md">
      {children}
      <div className="grid grid-cols-2 gap-md max-sm:w-full">
        {dates.map(({ name, label, value }) => (
          <label key={name} className="flex min-w-0 flex-col gap-xs text-label-lg">
            {label}
            <input
              type="date"
              value={value}
              onChange={(event) => filter({ [name]: event.target.value })}
              className={`${control} w-full max-[22.5rem]:px-sm max-[22.5rem]:text-body-md`}
            />
          </label>
        ))}
      </div>
    </div>
  );
}
