import { Pencil } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { get, send, type Cinema, type HallInfo, type HallSeat } from "../api";
import AdminCinema, { waiting } from "../components/AdminCinema";
import Confirm from "../components/Confirm";
import { brushOf } from "../components/HallPlan";
import Problem from "../components/Problem";
import { halls } from "../components/Showtimes";
import SwipeButton from "../components/SwipeButton";
import { useLoad } from "../load";
import { action, actionIcon, actionText, sliding, swipeRow, white } from "../styles";
import { useSwipe } from "../swipe";

const fills = { Standard: "fill-seat-free", Vip: "fill-seat-vip", Broken: "fill-seat-held" };

function vipRows(seats: HallSeat[]) {
  const vip = seats.filter(({ type }) => type === "Vip");
  if (!vip.length) return "Нест";
  const ranges: number[][] = [];
  for (const row of new Set(vip.map((seat) => seat.row))) {
    const last = ranges.at(-1);
    if (last?.at(-1) === row - 1) last[1] = row;
    else ranges.push([row]);
  }
  const rows =
    vip.length === seats.length ? "Ҳама" : ranges.map((range) => range.join("–")).join(", ");
  return `${rows} (${vip.length} ҷой)`;
}

function Preview({ hall, seats }: { hall: HallInfo; seats: HallSeat[] }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${hall.seatsPerRow * 5 - 1} ${hall.rowsCount * 5 - 1}`}
      className="h-11 w-[72px] shrink-0"
    >
      {seats.map((seat) => (
        <rect
          key={seat.id}
          x={(seat.number - 1) * 5}
          y={(seat.row - 1) * 5}
          width="4"
          height="4"
          rx="1"
          className={fills[brushOf(seat)]}
        />
      ))}
    </svg>
  );
}

function List({ cinema }: { cinema: Cinema }) {
  const { data, error, loading, retry } = useLoad(async () => {
    const list = await get<HallInfo[]>(`halls/cinema/${cinema.id}`);
    return Promise.all(
      list.map(async (hall) => ({ hall, seats: await get<HallSeat[]>(`seats/hall/${hall.id}`) })),
    );
  }, [cinema.id]);
  const swipe = useSwipe();
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<HallInfo | null>(null);
  const [refusal, setRefusal] = useState<{ text: string; hall: HallInfo } | null>(null);

  async function change(hall: HallInfo, isActive?: boolean) {
    if (busy) return swipe.close();
    setBusy(true);
    try {
      if (isActive === undefined) await send("DELETE", `halls/${hall.id}`);
      else await send("PUT", `halls/${hall.id}`, { ...hall, isActive });
      retry();
    } catch (reason) {
      setRefusal({ text: (reason as Error).message, hall });
      swipe.close();
    }
    setBusy(false);
  }

  return (
    <>
      <div className="flex flex-col-reverse gap-lg sm:flex-row sm:items-center sm:justify-between">
        <p className="text-body-md text-text-secondary">
          Барои нест кардан залро ба чап кашед. Бори дуюм кашед, бе пурсиш нест мешавад
        </p>
        <Link to={`new?cinema=${cinema.id}`} className={`${white} shrink-0`}>
          Илова кардани зал
        </Link>
      </div>
      {error ? (
        <Problem text={error} retry={retry} />
      ) : !data ? (
        waiting
      ) : !data.length ? (
        <p role="status" className="text-body-lg text-text-secondary">
          Дар ин кинотеатр зал нест
        </p>
      ) : (
        <div aria-busy={loading} className={loading ? "opacity-50" : ""}>
          <table className="w-full text-left max-md:block">
            <thead className="border-b border-border text-label-sm text-text-secondary max-md:sr-only">
              <tr className="*:py-sm *:pr-lg *:font-medium *:last:pr-0">
                <th scope="col">Зал</th>
                <th scope="col">Нақша</th>
                <th scope="col">Қаторҳои VIP</th>
                <th scope="col">Ҳолат</th>
                <th scope="col">
                  <span className="sr-only">Амалҳо</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-body-md max-md:block">
              {data.map(({ hall, seats }) => {
                const broken = seats.filter(({ isBroken }) => isBroken).length;
                const size = `${hall.rowsCount} × ${hall.seatsPerRow} (${seats.length} ҷой)`;
                const vip = vipRows(seats);
                const damaged = broken > 0 && (
                  <span className="block text-amber">Шикаста: {broken}</span>
                );
                const status = (
                  <select
                    aria-label={`Ҳолат: ${hall.name}`}
                    value={String(hall.isActive)}
                    disabled={busy}
                    onChange={(event) => change(hall, event.target.value === "true")}
                    className={`-my-md h-11 max-w-full gap-sm bg-transparent text-label-lg md:my-0 *:bg-panel *:text-primary ${hall.isActive ? "text-turquoise" : "text-amber"}`}
                  >
                    <option value="true">Фаъол</option>
                    <option value="false">Таъмир</option>
                  </select>
                );
                return (
                  <tr
                    key={hall.id}
                    {...swipe.bind(hall.id, () => change(hall))}
                    className={swipeRow}
                  >
                    <td className={`max-md:min-w-0 max-md:grow ${sliding}`}>
                      <div className="flex items-center gap-md lg:gap-lg">
                        <Preview hall={hall} seats={seats} />
                        <div className="min-w-0 wrap-anywhere">
                          <span className="text-label-lg">{hall.name}</span>
                          <span className="block text-text-secondary tabular-nums">
                            {halls[hall.type]}
                            <span className="md:hidden">, {seats.length} ҷой</span>
                          </span>
                          <div className="md:hidden">
                            {damaged}
                            {status}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="tabular-nums max-md:hidden">
                      {size}
                      {damaged}
                    </td>
                    <td className="tabular-nums max-md:hidden">{vip}</td>
                    <td className="max-md:hidden">{status}</td>
                    <td>
                      <div className={`flex justify-end ${sliding}`}>
                        <Link to={`${hall.id}`} className={action}>
                          <Pencil size={18} aria-hidden className={actionIcon} />
                          <span className={actionText}>Таҳрир</span>
                          <span className="sr-only">: {hall.name}</span>
                        </Link>
                      </div>
                      <SwipeButton
                        swipe={swipe}
                        id={hall.id}
                        text="Нест кардан"
                        name={hall.name}
                        busy={busy}
                        run={() => setRemoving(hall)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {data.some(({ hall }) => !hall.isActive) && (
            <p className="mt-lg text-body-md text-text-secondary">
              Дар зали «Таъмир» сеанси нав сохтан намешавад. Сеансҳои пештара мемонанд
            </p>
          )}
        </div>
      )}

      {removing && (
        <Confirm
          text={`«${removing.name}»-ро нест мекунед?`}
          note="Ҷойҳои он ҳам нест мешаванд. Баргардонидан намешавад."
          yes="Нест кардан"
          run={() => change(removing)}
          close={() => setRemoving(null)}
        />
      )}
      {refusal &&
        (refusal.text.startsWith("Зал сеанс") && refusal.hall.isActive ? (
          <Confirm
            text={refusal.text}
            note="Залро ба таъмир гузоштан мумкин: сеанси нав намешавад, сеансҳои пештара ва билетҳо мемонанд."
            yes="Ба таъмир гузоштан"
            no="Пӯшидан"
            run={() => change(refusal.hall, false)}
            close={() => setRefusal(null)}
          />
        ) : (
          <Confirm text={refusal.text} yes="Фаҳмо" no="" close={() => setRefusal(null)} />
        ))}
    </>
  );
}

export default function AdminHallsPage() {
  return (
    <AdminCinema title="Залҳо">{(cinema) => <List key={cinema.id} cinema={cinema} />}</AdminCinema>
  );
}
