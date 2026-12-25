import type { ReactNode } from "react";
import type { FoodOrder, Product } from "../api";

const grains = [
  [26, 42, 12],
  [42, 32, 14],
  [60, 30, 14],
  [75, 42, 12],
  [50, 44, 14],
];

function Popcorn({ grain, box, stripe }: { grain: string; box: string; stripe: string }) {
  return (
    <>
      <g fill={grain}>
        {grains.map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
      <path d="M16 46H84L74 120H26Z" fill={box} />
      <path d="M16 46H30L36 120H26ZM43 46H57L54 120H46ZM70 46H84L74 120H64Z" fill={stripe} />
    </>
  );
}

function Cup({ color, straw }: { color: string; straw: string }) {
  return (
    <>
      <path d="M54 32L62 4L76 8" fill="none" stroke={straw} strokeWidth="5" />
      <path d="M22 40H78L70 120H30Z" fill={color} />
      <rect x="17" y="30" width="66" height="11" rx="4" fill="#fff" />
    </>
  );
}

const salty = <Popcorn grain="#ffe3a8" box="#fff" stripe="#ff2410" />;
const caramel = <Popcorn grain="#d98a2b" box="#ffc065" stripe="#7a3d12" />;
const soda = (
  <>
    <Cup color="#ff2410" straw="#fff" />
    <path d="M25 66H75L72 90H28Z" fill="#fff" />
  </>
);
const tea = (
  <>
    <Cup color="#d98a2b" straw="#3fe0d0" />
    <circle cx="50" cy="78" r="16" fill="#ffe36b" />
    <path d="M50 62V94M34 78H66" stroke="#fff" strokeWidth="3" />
  </>
);
const water = (
  <>
    <rect x="42" y="8" width="16" height="11" rx="2" fill="#fff" />
    <path d="M42 20H58V32L68 48V114Q68 120 62 120H38Q32 120 32 114V48L42 32Z" fill="#8fd3ee" />
    <rect x="32" y="62" width="36" height="26" fill="#fff" />
  </>
);
const nachos = (
  <>
    <path d="M14 86L30 46L48 86ZM36 86L52 34L70 86ZM56 86L74 48L88 86Z" fill="#f2a93b" />
    <path d="M24 62L30 46L38 63Q31 72 24 62ZM45 58L52 34L61 60Q52 70 45 58Z" fill="#ffe36b" />
    <path d="M8 80H92L82 120H18Z" fill="#ff2410" />
    <path d="M12 96H88L85 106H15Z" fill="#fff" />
  </>
);
const chocolate = (
  <>
    <path d="M30 30H70V70H30Z" fill="#7a3d12" />
    <path d="M50 30V70M30 50H70" stroke="#4d2408" strokeWidth="3" />
    <path d="M26 62L34 56L42 62L50 56L58 62L66 56L74 62V120H26Z" fill="#97304a" />
    <rect x="26" y="80" width="48" height="20" fill="#ffc065" />
  </>
);
const pack = (
  <>
    <path d="M22 26H78L74 40L80 106L78 120H22L20 106L26 40Z" fill="#ffc065" />
    <path d="M22 26H78L76 34H24ZM21 112H79L78 120H22Z" fill="#fff" />
    <circle cx="50" cy="74" r="17" fill="#ff2410" />
  </>
);
const combo = (
  <>
    <g transform="translate(-14 24) scale(.8)">{soda}</g>
    <g transform="translate(74 24) scale(.8)">{soda}</g>
    <g transform="translate(20 0)">{salty}</g>
  </>
);

const pictures: [Product["category"], RegExp, ReactNode][] = [
  ["Popcorn", /карамел/i, caramel],
  ["Popcorn", /./, salty],
  ["Drink", /^об(\s|$)/i, water],
  ["Drink", /чой/i, tea],
  ["Drink", /./, soda],
  ["Snack", /начос/i, nachos],
  ["Snack", /шоколад/i, chocolate],
  ["Snack", /./, pack],
  ["Combo", /./, combo],
];

type Props = { product: Pick<Product, "category" | "name" | "stock"> };

export default function BarDrawing({ product }: Props) {
  const { category, name } = product;
  const picture = pictures.find(([kind, words]) => kind === category && words.test(name));
  return (
    <svg
      aria-hidden
      viewBox={category === "Combo" ? "0 0 140 120" : "0 0 100 120"}
      preserveAspectRatio="xMidYMax meet"
      className={`w-full ${/хурд/i.test(name) ? "h-3/4" : "h-full"} ${product.stock ? "" : "opacity-50 grayscale"}`}
    >
      {picture?.[2]}
    </svg>
  );
}

export type OrderProps = { order: FoodOrder; products: Product[] | null };

export function OrderDrawings({ order, products }: OrderProps) {
  const shown = order.items.length > 3 ? 2 : 3;
  const rest = order.items.length - shown;
  return (
    <>
      <span className="sr-only">
        {order.items.map(({ name, quantity }) => `${quantity} × ${name}`).join("; ")}
      </span>
      <span aria-hidden className="flex size-full items-end gap-md text-label-lg tabular-nums">
        {products &&
          order.items.slice(0, shown).map(({ productId, name, quantity }) => {
            const product = products.find(({ id }) => id === productId);
            return (
              <span key={productId} className="flex h-full min-w-0 items-end">
                {product ? (
                  <span
                    className={`flex h-full min-w-0 items-end ${product.category === "Combo" ? "aspect-[7/6]" : "aspect-[5/6]"}`}
                  >
                    <BarDrawing product={{ ...product, stock: 1 }} />
                  </span>
                ) : (
                  <span className="line-clamp-3 max-w-24 text-body-md wrap-anywhere">{name}</span>
                )}
                {quantity > 1 && <span className="ml-xs shrink-0">×{quantity}</span>}
              </span>
            );
          })}
        {rest > 0 && <span className="shrink-0 text-text-secondary">+{rest}</span>}
      </span>
    </>
  );
}
