import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { get, isLoggedIn } from "./api";

export type User = {
  id: number;
  fullName: string;
  email: string;
  roles: string[];
  cinemaId: number | null;
};
export const isAdmin = ({ roles }: Pick<User, "roles">) =>
  roles.includes("Admin") || roles.includes("SuperAdmin");
export const isManager = (user: User) => isAdmin(user) || user.roles.includes("Manager");
export const canSell = (user: User) => isManager(user) || user.roles.includes("Cashier");
export const canServe = (user: User) => isManager(user) || user.roles.includes("BarEmployee");
export const canCheck = ({ roles }: User) =>
  roles.includes("Controller") || roles.includes("SuperAdmin");

const Context = createContext<User | null | undefined>(null);
export const useUser = () => useContext(Context);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(() =>
    isLoggedIn() ? undefined : null,
  );

  useEffect(() => {
    function load() {
      if (!isLoggedIn()) return setUser(null);
      setUser((old) => old ?? undefined);
      get<User>("auth/me").then(
        (me) => setUser(isLoggedIn() ? me : null),
        () => setUser(null),
      );
    }
    load();
    addEventListener("login", load);
    addEventListener("storage", load);
    return () => {
      removeEventListener("login", load);
      removeEventListener("storage", load);
    };
  }, []);

  return <Context value={user}>{children}</Context>;
}
