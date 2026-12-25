import { useEffect, useState } from "react";

type State<T> = { data: T | null; error: string; loading: boolean };

export function useLoad<T>(load: () => Promise<T>, inputs: unknown[]) {
  const [state, setState] = useState<State<T>>({ data: null, error: "", loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setState((old) => ({ ...old, error: "", loading: true }));
    load().then(
      (data) => current && setState({ data, error: "", loading: false }),
      (reason: Error) =>
        current && setState((old) => ({ ...old, error: reason.message, loading: false })),
    );
    return () => {
      current = false;
    };
  }, [...inputs, attempt]);

  return { ...state, retry: () => setAttempt((old) => old + 1) };
}
