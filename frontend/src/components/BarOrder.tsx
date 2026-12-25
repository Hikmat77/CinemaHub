import { useState, type FormEvent } from "react";
import { send, type FoodOrder } from "../api";
import { dark, white } from "../styles";
import { emptyCart } from "./BarMenu";
import TestCards from "./TestCards";
import { money } from "./TicketPaper";

const steps = [
  ["Paid", "Пардохтшуда"],
  ["Ready", "Тайёр"],
  ["PickedUp", "Гирифташуда"],
];
const notes: Partial<Record<FoodOrder["status"], string>> = {
  Paid: "Фармоишро тайёр мекунанд. Баъд ин кодро дар бар гӯед.",
  Ready: "Фармоиш тайёр аст. Ин кодро дар бар гӯед.",
  PickedUp: "Фармоиш гирифта шуд. Иштиҳои том!",
};

export const isActive = ({ status }: FoodOrder) => status === "Paid" || status === "Ready";
export const orderLink = ({ id, cinemaName }: FoodOrder) =>
  `/bar?${new URLSearchParams({ cinema: cinemaName, order: String(id) })}`;

export function OrderState({ order }: { order: FoodOrder }) {
  const ready = order.status === "Ready";
  return (
    <span className={ready ? "text-turquoise" : "text-amber"}>
      {ready ? "Фармоиш тайёр аст" : "Фармоишро тайёр мекунанд"}
    </span>
  );
}

type Props = {
  order: FoodOrder;
  change: (order: FoodOrder) => void;
  reload: () => void;
  leave: () => void;
};

function Payment({ order, change, reload, leave }: Props) {
  const [card, setCard] = useState("ok");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  async function act(run: () => Promise<void>) {
    setBusy(true);
    setFailure("");
    try {
      await run();
    } catch (reason) {
      setFailure((reason as Error).message);
      reload();
      setBusy(false);
    }
  }

  function pay(event: FormEvent) {
    event.preventDefault();
    act(async () => {
      const paid = await send<FoodOrder>("POST", `foodorders/${order.id}/pay`, {
        method: "TestCard",
        testCard: card,
      });
      emptyCart(order);
      change(paid);
    });
  }

  const cancel = () =>
    act(async () => {
      await send("PATCH", `foodorders/${order.id}/status`, { status: "Cancelled" });
      leave();
    });

  return (
    <form onSubmit={pay} className="flex flex-col gap-xl">
      <TestCards
        value={card}
        choose={(value) => {
          setCard(value);
          setFailure("");
        }}
      />
      {failure && (
        <p role="alert" className="text-label-lg text-brand-red">
          {failure}
        </p>
      )}
      <div className="flex flex-col gap-sm">
        <button disabled={busy} className={`${white} tabular-nums`}>
          Пардохт, {money(order.total)}
        </button>
        <button type="button" disabled={busy} onClick={cancel} className={dark}>
          Бекор кардан
        </button>
      </div>
    </form>
  );
}

export default function BarOrder(props: Props) {
  const { order, leave } = props;
  const { id, status, pickupCode, items, total } = order;
  const reached = steps.findIndex(([step]) => step === status);

  return (
    <div className="flex flex-col gap-2xl pb-3xl lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-4xl">
      <div className="flex flex-col gap-2xl">
        {status === "Cancelled" ? (
          <p role="status" className="text-headline-md">
            Фармоиш бекор шуд
          </p>
        ) : (
          reached >= 0 && (
            <div className="flex flex-col gap-xl">
              <div>
                <p role="status" className="text-body-lg text-text-secondary">
                  {notes[status]}
                </p>
                {status !== "PickedUp" && (
                  <p className="mt-sm text-[56px] leading-tight font-bold tracking-wider lg:text-[88px]">
                    {pickupCode}
                  </p>
                )}
              </div>
              <ol className="grid max-w-[600px] grid-cols-3 gap-sm">
                {steps.map(([step, name], index) => (
                  <li
                    key={step}
                    aria-current={index === reached ? "step" : undefined}
                    className={`border-t-4 pt-sm text-label-sm sm:text-label-lg ${index <= reached ? "border-turquoise" : "border-border text-text-secondary"}`}
                  >
                    {name}
                  </li>
                ))}
              </ol>
            </div>
          )
        )}
        <div className="tabular-nums">
          <h2 className="mb-sm text-title-lg">Фармоиши № {id}</h2>
          <ul className="divide-y divide-border">
            {items.map(({ productId, name, quantity, price }) => (
              <li key={productId} className="flex justify-between gap-lg py-md text-body-lg">
                <span className="min-w-0 wrap-anywhere">
                  {quantity} × {name}
                </span>
                <span className="shrink-0">{money(price * quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between gap-lg border-t border-border-strong pt-md text-title-lg">
            <span>Ҳамагӣ</span>
            <span>{money(total)}</span>
          </p>
        </div>
      </div>
      {status === "New" ? (
        <Payment {...props} />
      ) : (
        <button type="button" onClick={leave} className={dark}>
          Боз фармоиш додан
        </button>
      )}
    </div>
  );
}
