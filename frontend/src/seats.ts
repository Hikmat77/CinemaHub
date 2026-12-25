import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { get, type Seat, type SeatPlan, type Showtime } from "./api";
import { useLoad } from "./load";

export const maxSeats = 8;
export const limit = `Аз ${maxSeats} ҷой зиёд гирифтан намешавад`;
export const nameOf = ({ row, number }: Seat) => `Қатор ${row}, ҷой ${number}`;

export const isFull = ({ seats }: SeatPlan) => !seats.some(({ state }) => state === "Free");

type Place = Pick<Seat, "row" | "number">;
export type News = { ids: number[]; text: string };

export function summary(seats: Place[]) {
  const rows = [...new Set(seats.map(({ row }) => row))];
  return rows
    .map((row) => {
      const numbers = seats.filter((seat) => seat.row === row).map(({ number }) => number);
      return `Қатор ${row}, ҷой ${numbers.join(", ")}`;
    })
    .join("; ");
}

export const brief = (seats: Place[]) =>
  seats.some(({ row }) => row !== seats[0].row)
    ? `${seats.length} ҷой интихоб шуд`
    : summary(seats);

export function closedText({ status, startsAt }: Showtime) {
  if (status === "Cancelled") return "Сеанс бекор шудааст";
  if (Date.parse(startsAt) <= Date.now()) return "Сеанс аллакай сар шудааст";
}

export function useSeats(showtimeId: number) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const {
    data: plan,
    error,
    loading,
    retry,
  } = useLoad(() => get<SeatPlan>(`bookings/seat-map?showtimeId=${showtimeId}`), [showtimeId]);
  const [best, setBest] = useState(0);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [news, setNews] = useState<News>();
  const before = useRef<Map<number, Seat["state"]>>(null);

  useEffect(() => {
    const timer = setInterval(() => document.hidden || loading || retry(), 2000);
    return () => clearInterval(timer);
  });

  useEffect(() => {
    if (!plan) return;
    const old = before.current;
    before.current = new Map(plan.seats.map(({ seatId, state }) => [seatId, state]));
    if (!old) return;
    const taken = plan.seats.filter(
      ({ seatId, state }) => old.get(seatId) === "Free" && (state === "Held" || state === "Sold"),
    );
    const freed = plan.seats.filter(
      ({ seatId, state }) => state === "Free" && old.has(seatId) && old.get(seatId) !== "Free",
    );
    const changed = taken.length ? taken : freed;
    if (changed.length)
      setNews({
        ids: changed.map(({ seatId }) => seatId),
        text: `${summary(changed)} ҳозир ${taken.length ? "гирифта" : "холӣ"} шуд`,
      });
  }, [plan]);

  useEffect(() => {
    if (!news) return;
    const timer = setTimeout(() => setNews(undefined), 5000);
    return () => clearTimeout(timer);
  }, [news]);

  const ids = params.get("seats")?.split(",").map(Number) ?? [];
  const seats = (plan?.seats ?? [])
    .filter(({ seatId, state }) => state === "Free" && ids.includes(seatId))
    .slice(0, maxSeats);
  const lost = plan && ids.length > seats.length;

  function withSeats(next: number[]) {
    const search = new URLSearchParams(params);
    if (next.length) search.set("seats", next.join());
    else search.delete("seats");
    return search;
  }

  function choose(next: number[], count = 0, text = "") {
    setParams(withSeats(next), { replace: true });
    setBest(count);
    setNote(text);
  }

  function toggle({ seatId }: Seat) {
    const chosen = seats.map((seat) => seat.seatId);
    if (chosen.includes(seatId)) choose(chosen.filter((id) => id !== seatId));
    else if (chosen.length === maxSeats) setNote(limit);
    else choose([...chosen, seatId]);
  }

  async function findBest(count: number) {
    if (busy) return;
    setBusy(true);
    try {
      const found = await get<{ together: boolean; seats: Seat[] }>(
        `bookings/best-seats?showtimeId=${showtimeId}&count=${count}`,
      );
      choose(
        found.seats.map(({ seatId }) => seatId),
        count,
        found.together ? "" : "Ин қадар ҷой паҳлӯи ҳам нест",
      );
    } catch (reason) {
      setNote((reason as Error).message);
    }
    setBusy(false);
  }

  return {
    plan,
    error,
    retry,
    seats,
    last: seats.find(({ seatId }) => seatId === ids.at(-1)) ?? seats.at(-1),
    total: seats.reduce((sum, { price }) => sum + price, 0),
    news,
    warning: note || (lost ? "Ҷойи интихобшуда аллакай банд аст" : ""),
    best,
    choose,
    toggle,
    findBest,
    next: () =>
      navigate(`/showtimes/${showtimeId}/order?${withSeats(seats.map(({ seatId }) => seatId))}`),
  };
}
