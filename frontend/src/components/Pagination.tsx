import { Link, useSearchParams } from "react-router";
import { chip, chosen, other } from "../styles";

type Props = { total: number; replace?: boolean; onClick?: () => void };

export default function Pagination({ total, replace, onClick }: Props) {
  const [params] = useSearchParams();
  const page = params.get("page") ?? "1";
  if (total < 2) return null;

  function link(number: number) {
    const next = new URLSearchParams(params);
    next.set("page", String(number));
    return `?${next}`;
  }

  return (
    <nav aria-label="Саҳифаҳо" className="flex flex-wrap justify-center gap-sm">
      {Array.from({ length: total }, (_, index) => index + 1).map((number) => {
        const active = page === String(number);
        return (
          <Link
            key={number}
            to={link(number)}
            replace={replace}
            onClick={onClick}
            aria-current={active ? "page" : undefined}
            className={`${chip} min-w-11 px-xs tabular-nums ${active ? chosen : other}`}
          >
            {number}
          </Link>
        );
      })}
    </nav>
  );
}
