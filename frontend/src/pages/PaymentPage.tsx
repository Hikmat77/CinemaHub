import { CircleAlert, Clock3, WifiOff } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router";
import { get, send, type Booking } from "../api";
import BackHeader from "../components/BackHeader";
import BookedHall from "../components/BookedHall";
import Clock from "../components/Clock";
import Confirm from "../components/Confirm";
import Paid from "../components/Paid";
import Problem from "../components/Problem";
import Steps from "../components/Steps";
import { useLoad } from "../load";
import { brief } from "../seats";
import { quiet, white } from "../styles";
import { dateOfMoment, timeOf } from "../time";
import { useUser } from "../user";

const cards = [
  { value: "ok", name: "Корти тестӣ: мегузарад" },
  { value: "fail", name: "Корти тестӣ: рад мешавад" },
];

const refused = {
  icon: <CircleAlert aria-hidden className="shrink-0 text-brand-red" />,
  text: "Пардохт рад шуд",
  note: "Бонк амалиётро тасдиқ накард, пул гирифта нашуд. Боз кӯшиш кунед ё корти дигарро интихоб кунед.",
  no: "Корти дигар",
};
const offline = {
  icon: <WifiOff aria-hidden className="shrink-0 text-brand-red" />,
  text: "Пайваст нест",
  note: "Пайваст ба интернет қатъ шуд. Шабакаро санҷед ва дубора кӯшиш кунед.",
  no: "Пӯшидан",
};
const late = "Вақти брон гузашт";

const waiting = (
  <div
    role="status"
    aria-label="Бор мешавад"
    className="h-[480px] animate-pulse rounded-lg bg-panel"
  />
);

type Props = {
  booking: Booking;
  seatsLink: string;
  expired: boolean;
  end: () => void;
  retry: () => void;
};

function Payment({ booking, seatsLink, expired, end, retry }: Props) {
  const navigate = useNavigate();
  const { id, seats } = booking;
  const [card, setCard] = useState("ok");
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [failure, setFailure] = useState("");
  const [trouble, setTrouble] = useState<typeof refused & { run: () => void }>();
  const options = useRef<HTMLFieldSetElement>(null);
  const price = `${booking.finalPrice.toLocaleString("ru")} сомонӣ`;

  async function act(run: () => Promise<void>) {
    setBusy(true);
    setFailure("");
    try {
      await run();
    } catch (reason) {
      const { message, status } = reason as Error & { status?: number };
      if (message === late) end();
      else if (status === 402 || !status)
        setTrouble({ ...(status ? refused : offline), run: () => act(run) });
      else setFailure(message);
      retry();
    }
    setBusy(false);
  }

  function pay(event: FormEvent) {
    event.preventDefault();
    act(async () => {
      await send("POST", `payments/booking/${id}`, { method: "TestCard", testCard: card });
      retry();
    });
  }

  const cancel = () =>
    act(async () => {
      await send("DELETE", `bookings/${id}`);
      navigate(seatsLink, { replace: true });
    });

  return (
    <>
      <form
        onSubmit={pay}
        className="flex flex-1 flex-col gap-xl lg:flex-none lg:justify-between lg:gap-lg"
      >
        <div className="hidden items-center justify-between gap-lg lg:flex">
          <p className="text-body-md text-text-secondary">
            Ҷойҳо 10 дақиқа барои шумо нигоҳ дошта мешаванд
          </p>
          <Clock until={booking.expiresAt} end={end} className="text-display-lg text-amber" />
        </div>

        <div className="flex flex-col gap-xs">
          <h1 className="text-headline-md lg:text-headline-lg">{booking.movieTitle}</h1>
          <p className="text-body-md text-text-secondary tabular-nums lg:text-body-lg">
            {dateOfMoment(booking.startsAt)}, {timeOf(booking.startsAt)}
            <br />
            {booking.cinemaName}, {booking.hallName}
          </p>
          <p className="mt-sm text-title-lg text-amber tabular-nums">{brief(seats)}</p>
          <p className="mt-sm text-body-md text-text-secondary lg:hidden">
            Ҷойҳо 10 дақиқа барои шумо нигоҳ дошта мешаванд
          </p>
        </div>

        <fieldset ref={options} className="flex flex-col gap-sm">
          <legend className="mb-sm text-title-md">Усули пардохт</legend>
          {cards.map(({ value, name }) => (
            <label
              key={value}
              className="flex h-12 cursor-pointer items-center gap-md rounded-sm border border-border-strong px-lg text-body-md hover:border-text-secondary has-checked:border-primary"
            >
              <input
                type="radio"
                name="card"
                value={value}
                checked={card === value}
                onChange={() => {
                  setCard(value);
                  setFailure("");
                }}
                className="size-5 accent-turquoise"
              />
              {name}
            </label>
          ))}
          <p className="text-label-sm text-text-secondary">Рақами корти ҳақиқиро нанависед</p>
        </fieldset>

        <div className="sticky bottom-0 z-10 -mx-lg mt-auto flex flex-col gap-sm border-t border-border bg-background px-lg pt-lg pb-xs lg:static lg:m-0 lg:border-0 lg:p-0">
          {failure && (
            <p role="alert" className="text-label-lg text-brand-red">
              {failure}
            </p>
          )}
          <button disabled={busy} className={`${white} tabular-nums lg:h-15`}>
            Пардохт, {price}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setAsking(true)}
            className={`${quiet} my-0`}
          >
            Бекор кардани брон
          </button>
        </div>
      </form>

      {expired ? (
        <Confirm
          key="expired"
          icon={<Clock3 aria-hidden className="shrink-0 text-amber" />}
          text={late}
          note="Муҳлати 10 дақиқа ба охир расид. Ҷойҳоро аз нав интихоб кунед."
          yes="Аз нав интихоб кардан"
          no=""
          close={() => navigate(seatsLink, { replace: true })}
        />
      ) : trouble ? (
        <Confirm
          key="trouble"
          {...trouble}
          yes="Боз кӯшиш кардан"
          close={() => {
            setTrouble(undefined);
            options.current!.querySelector<HTMLInputElement>(":checked")!.focus();
          }}
        />
      ) : (
        asking && (
          <Confirm
            key="asking"
            text="Бронро бекор мекунед?"
            yes="Бекор кардан"
            run={cancel}
            close={() => setAsking(false)}
          />
        )
      )}
    </>
  );
}

export default function PaymentPage() {
  const { id } = useParams();
  const { pathname } = useLocation();
  const user = useUser();
  const { data, error, retry } = useLoad(() => get<Booking>(`bookings/${id}`), [id, user?.id]);
  const [ended, setEnded] = useState("");
  const booking = String(data?.id) === id ? data : null;
  const room = booking?.roomId ? `?room=${booking.roomId}` : "";
  const seats = booking ? `/showtimes/${booking.showtimeId}${room}` : "/schedule";
  const paid = booking?.status === "Paid";

  if (user === null) return <Navigate to="/login" state={{ from: pathname }} replace />;
  return (
    <>
      <Steps current={paid ? undefined : 3} />
      {!paid && (
        <BackHeader
          title="Пардохт"
          to={seats}
          aside={
            booking &&
            booking.status !== "Cancelled" && (
              <Clock
                until={booking.expiresAt}
                end={() => setEnded(id!)}
                className="text-title-lg text-amber"
              />
            )
          }
        />
      )}
      <main className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col px-lg pt-lg lg:px-2xl lg:py-2xl">
        {!booking ? (
          error ? (
            <Problem text={error} retry={retry} />
          ) : (
            waiting
          )
        ) : booking.status === "Cancelled" ? (
          <div className="flex flex-col items-start gap-lg">
            <h1 role="status" className="text-headline-md lg:text-headline-lg">
              Брон бекор шудааст
            </h1>
            <Link to={seats} className={white}>
              Аз нав интихоб кардани ҷой
            </Link>
          </div>
        ) : (
          <div className="flex flex-1 flex-col gap-xl lg:grid lg:flex-none lg:grid-cols-[minmax(0,1fr)_404px] lg:gap-4xl">
            <BookedHall booking={booking} />
            {paid ? (
              <Paid booking={booking} />
            ) : (
              <Payment
                key={id}
                booking={booking}
                seatsLink={seats}
                expired={booking.status === "Expired" || ended === id}
                end={() => setEnded(id!)}
                retry={retry}
              />
            )}
          </div>
        )}
      </main>
    </>
  );
}
