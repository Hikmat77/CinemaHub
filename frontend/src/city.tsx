import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { get, type City } from "./api";

type Value = {
  cities: City[] | null;
  city: City | undefined;
  error: string;
  choose: (id: string) => void;
  retry: () => void;
};
const Context = createContext<Value>(null!);
export const useCity = () => useContext(Context);

export function CityProvider({ children }: { children: ReactNode }) {
  const [cities, setCities] = useState<City[] | null>(null);
  const [chosen, setChosen] = useState(() => localStorage.getItem("cityId") ?? "");
  const [error, setError] = useState("");

  function retry() {
    setError("");
    get<City[]>("cities").then(setCities, (reason: Error) => setError(reason.message));
  }
  useEffect(retry, []);

  function choose(id: string) {
    localStorage.setItem("cityId", id);
    setChosen(id);
  }

  const city =
    cities?.find((item) => String(item.id) === chosen) ??
    cities?.find((item) => item.name === "Душанбе") ??
    cities?.[0];
  return <Context value={{ cities, city, error, choose, retry }}>{children}</Context>;
}
