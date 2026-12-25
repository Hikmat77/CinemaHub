import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { getPage, send, type Movie, type Review } from "../api";
import { useLoad } from "../load";
import { dateOfMoment } from "../time";
import { isAdmin, useUser } from "../user";
import Confirm from "./Confirm";
import OwnReview from "./OwnReview";
import Pagination from "./Pagination";
import Problem from "./Problem";
import { ReviewText, Ticket } from "./ReviewTicket";

function Summary({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-xl lg:sticky lg:top-[104px] lg:flex-col lg:items-start lg:gap-lg">
      <p className="text-[64px] leading-none font-bold text-amber tabular-nums lg:text-[96px]">
        {rating.toFixed(1)}
      </p>
      <div className="flex w-full flex-col gap-md">
        <div aria-hidden className="flex gap-xs">
          {Array.from({ length: 10 }, (_, seat) => (
            <span
              key={seat}
              className="h-5 grow overflow-hidden rounded-t-sm rounded-b-xs bg-surface-elevated"
            >
              <span
                className="block h-full bg-amber"
                style={{ width: `${Math.min(Math.max(rating - seat, 0), 1) * 100}%` }}
              />
            </span>
          ))}
        </div>
        <p className="text-title-md tabular-nums">{count} отзыв</p>
      </div>
    </div>
  );
}

export default function Reviews({ movie, changed }: { movie: Movie; changed: () => void }) {
  const user = useUser();
  const [params, setParams] = useSearchParams();
  const page = params.get("page") ?? "1";
  const { data, error, loading, retry } = useLoad(
    () =>
      getPage<Review>(
        `reviews/movie/${movie.id}?${new URLSearchParams({ pageNumber: page, pageSize: "6" })}`,
      ),
    [movie.id, page],
  );

  const [removing, setRemoving] = useState<Review>();
  const [failure, setFailure] = useState("");

  if (error) return <Problem text={error} retry={retry} />;
  if (!data)
    return (
      <div
        role="status"
        aria-label="Бор мешавад"
        className="h-32 animate-pulse rounded-md bg-panel"
      />
    );

  function refresh() {
    const first = new URLSearchParams(params);
    first.delete("page");
    setParams(first, { replace: true });
    retry();
    changed();
  }

  async function remove(id: number) {
    setFailure("");
    try {
      await send<boolean>("DELETE", `reviews/${id}`);
      refresh();
    } catch (reason) {
      setFailure((reason as Error).message);
    }
  }

  return (
    <div className="grid items-start gap-xl lg:grid-cols-[280px_1fr] lg:gap-3xl">
      {data.totalCount ? (
        <Summary rating={movie.rating} count={data.totalCount} />
      ) : (
        <p className="text-body-lg text-text-secondary">Ҳоло отзыв нест.</p>
      )}
      <div className="flex min-w-0 flex-col gap-md lg:gap-xl">
        {user !== undefined && (
          <OwnReview key={user?.id} movie={movie} user={user} changed={refresh} />
        )}
        {failure && (
          <p role="alert" className="text-label-lg text-brand-red">
            {failure}
          </p>
        )}
        <ul
          aria-busy={loading}
          className={`grid grid-flow-dense gap-md md:grid-cols-2 lg:gap-xl ${loading ? "opacity-50" : ""}`}
        >
          {data.items
            .filter(({ userId }) => userId !== user?.id)
            .map((review) => (
              <li
                key={review.id}
                className="transition-transform duration-200 motion-safe:hover:-translate-y-1 motion-safe:hover:-rotate-1 md:has-[[aria-expanded=true]]:col-span-2"
              >
                <Ticket score={review.score}>
                  {review.text && <ReviewText text={review.text} />}
                  <div className="flex flex-wrap items-baseline justify-between gap-x-md gap-y-xs">
                    <h3 className="text-label-lg wrap-anywhere">{review.userName}</h3>
                    <span className="text-label-sm text-text-secondary tabular-nums">
                      {dateOfMoment(review.createdAt)}
                    </span>
                  </div>
                  {user && isAdmin(user) && (
                    <button
                      type="button"
                      aria-label={`Нест кардани отзыви ${review.userName}`}
                      onClick={() => setRemoving(review)}
                      className="-my-md inline-flex h-11 items-center gap-sm self-start text-label-lg text-text-secondary hover:text-brand-red"
                    >
                      <Trash2 size={16} aria-hidden />
                      Нест кардан
                    </button>
                  )}
                </Ticket>
              </li>
            ))}
        </ul>
        <Pagination total={data.totalPages} replace />
      </div>
      {removing && (
        <Confirm
          text={`Отзыви «${removing.userName}»-ро нест мекунед?`}
          note="Рейтинги филм аз нав ҳисоб мешавад."
          yes="Нест кардан"
          run={() => remove(removing.id)}
          close={() => setRemoving(undefined)}
        />
      )}
    </div>
  );
}
