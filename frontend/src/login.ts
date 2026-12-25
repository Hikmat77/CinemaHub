import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { saveTokens, send, type Tokens } from "./api";

export function useLogin() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [opened, setOpened] = useState(false);
  const from: string = !state?.from || state.from === "/" ? "/movies" : state.from;

  async function login(email: string, password: string) {
    saveTokens(await send<Tokens>("POST", "auth/login", { email, password }));
    setOpened(true);
  }

  function enter() {
    dispatchEvent(new Event("login"));
    navigate(from, { replace: true });
  }

  return {
    from,
    state,
    invited: from.startsWith("/rooms/"),
    login,
    opened: opened ? enter : undefined,
  };
}
