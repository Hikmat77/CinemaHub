import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { get, send, type FoodOrder, type Product } from "../api";
import { useLoad } from "../load";
import { white } from "../styles";
import { useUser } from "../user";
import { waiting } from "./AdminCinema";
import BarDrawing from "./BarDrawing";
import Counter from "./Counter";
import Problem from "./Problem";
import { money } from "./TicketPaper";

type Cart = Record<number, number>;

const order: Product["category"][] = ["Popcorn", "Combo", "Drink", "Snack"];
export const onShelf = (products: Product[]) =>
  products
    .filter(({ isActive }) => isActive)
    .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
export const limitOf = ({ stock }: Product) => Math.min(stock, 50);

const readCart = () => JSON.parse(sessionStorage.getItem("cart") ?? "{}") as Cart;
const saveCart = (cart: Cart) => sessionStorage.setItem("cart", JSON.stringify(cart));

export function emptyCart(order: FoodOrder) {
  const cart = readCart();
  for (const { productId } of order.items) delete cart[productId];
  saveCart(cart);
}

type Props = { cinemaId: number; made: (order: FoodOrder) => void };

export default function BarMenu({ cinemaId, made }: Props) {
  const user = useUser();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { data, error, retry } = useLoad(
    () => get<Product[]>(`products?cinemaId=${cinemaId}`),
    [cinemaId],
  );
  const [cart, setCart] = useState(readCart);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  if (!data) return error ? <Problem text={error} retry={retry} /> : waiting;

  const products = onShelf(data);
  if (!products.length)
    return <p className="text-body-lg text-text-secondary">Дар ин бар ҳоло чизе нест</p>;

  const countOf = (product: Product) => Math.min(cart[product.id] ?? 0, limitOf(product));
  const lines = products.filter((product) => countOf(product) > 0);
  const total = lines.reduce((sum, product) => sum + product.price * countOf(product), 0);
  const count = lines.reduce((sum, product) => sum + countOf(product), 0);

  function change({ id }: Product, value: number) {
    const next = { ...cart, [id]: value };
    setCart(next);
    saveCart(next);
    setFailure("");
  }

  async function submit() {
    if (!user) return navigate("/login", { state: { from: pathname + search } });
    setBusy(true);
    setFailure("");
    try {
      made(
        await send<FoodOrder>("POST", "foodorders", {
          cinemaId,
          items: lines.map((product) => ({ productId: product.id, quantity: countOf(product) })),
        }),
      );
    } catch (reason) {
      setFailure((reason as Error).message);
      retry();
      setBusy(false);
    }
  }

  return (
    <div className="flex grow flex-col gap-2xl">
      <ul className="grid grid-cols-2 gap-y-3xl overflow-x-clip sm:grid-cols-3 lg:grid-cols-5">
        {products.map((product) => {
          const value = countOf(product);
          const limit = limitOf(product);
          return (
            <li key={product.id} className="group flex min-w-0 flex-col text-center tabular-nums">
              <div className="relative flex h-[132px] items-end px-sm after:absolute after:top-full after:left-0 after:h-[6px] after:w-full after:bg-seat-free group-last:after:w-screen lg:h-[156px]">
                <BarDrawing product={product} />
              </div>
              <div className="mt-[6px] flex grow flex-col items-center gap-xs px-sm pt-md">
                <p
                  className={`text-body-md wrap-anywhere lg:text-body-lg ${limit ? "" : "text-text-secondary"}`}
                >
                  {product.name}
                </p>
                <p className={`mt-auto ${limit ? "text-amber" : "text-text-secondary"}`}>
                  <span className="text-headline-md">{product.price.toLocaleString("ru")}</span>{" "}
                  <span className="text-label-sm">сомонӣ</span>
                </p>
                {limit ? (
                  <Counter
                    name={product.name}
                    value={value}
                    limit={limit}
                    busy={busy}
                    change={(value) => change(product, value)}
                  />
                ) : (
                  <span className="flex h-11 items-center text-label-lg text-text-secondary">
                    Тамом шуд
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {count > 0 && (
        <section
          aria-label="Фармоиш"
          className="sticky bottom-0 z-10 -mx-lg mt-auto flex flex-col gap-sm border-t border-border bg-background px-lg py-lg lg:-mx-2xl lg:px-2xl"
        >
          {failure && (
            <p role="alert" className="text-label-lg text-brand-red">
              {failure}
            </p>
          )}
          <div className="flex items-center justify-between gap-lg lg:gap-2xl">
            <p className="line-clamp-2 min-w-0 grow text-body-lg text-text-secondary max-lg:hidden">
              {lines.map((product) => `${countOf(product)} × ${product.name}`).join("; ")}
            </p>
            <p className="flex flex-col tabular-nums lg:shrink-0">
              <span className="text-label-sm text-text-secondary lg:hidden">{count} дона</span>
              <span className="text-title-lg lg:text-headline-md">{money(total)}</span>
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={submit}
              className={`${white} shrink-0 max-sm:px-lg`}
            >
              Фармоиш додан
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
