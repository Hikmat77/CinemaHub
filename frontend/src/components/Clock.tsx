import { useEffect, useState } from "react";
import { serverNow } from "../api";

type Props = { until: string; end: () => void; className: string };

export default function Clock({ until, end, className }: Props) {
  const count = () => Math.max(0, Math.ceil((Date.parse(until) - serverNow()) / 1000));
  const [left, setLeft] = useState(count);

  useEffect(() => {
    const timer = setInterval(() => setLeft(count()), 1000);
    return () => clearInterval(timer);
  }, [until]);
  useEffect(() => {
    if (!left) end();
  }, [left]);

  return (
    <span role="timer" aria-label="Вақти боқимонда" className={`tabular-nums ${className}`}>
      {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
    </span>
  );
}
