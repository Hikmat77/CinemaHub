import { useEffect, useState } from "react";
import { get, type Cinema, type Product } from "../api";
import AdminCinema, { waiting } from "../components/AdminCinema";
import BarDrawing from "../components/BarDrawing";
import { onShelf } from "../components/BarMenu";
import Problem from "../components/Problem";
import ProductForm from "../components/ProductForm";
import StockForm from "../components/StockForm";
import { money } from "../components/TicketPaper";
import { useLoad } from "../load";
import { dark, white } from "../styles";

const few = 5;
const isFew = ({ stock }: Product) => stock > 0 && stock <= few;

type ShelfProps = {
  products: Product[];
  edit: (product: Product) => void;
  count: (product: Product) => void;
};

function Shelf({ products, edit, count }: ShelfProps) {
  return (
    <ul className="grid grid-cols-2 gap-y-3xl overflow-x-clip sm:grid-cols-3 lg:grid-cols-5">
      {products.map((product) => {
        const { id, name, price, stock, isActive } = product;
        return (
          <li key={id} className="group flex min-w-0 flex-col text-center tabular-nums">
            <button
              type="button"
              aria-label={`Таҳрир: ${name}`}
              onClick={() => edit(product)}
              className="relative flex h-[132px] items-end px-sm outline-offset-[-2px] after:absolute after:top-full after:left-0 after:h-[6px] after:w-full after:bg-seat-free group-last:after:w-screen lg:h-[156px]"
            >
              <BarDrawing product={isActive ? product : { ...product, stock: 0 }} />
            </button>
            <div className="mt-[6px] flex grow flex-col items-center gap-xs px-sm pt-md">
              <p
                className={`text-body-md wrap-anywhere lg:text-body-lg ${isActive ? "" : "text-text-secondary"}`}
              >
                {name}
              </p>
              <p className="mt-auto pt-sm text-[40px] leading-none font-bold">
                {stock}
                <span className="sr-only"> дона</span>
              </p>
              <p className="h-5 text-label-lg text-amber">
                {isActive && (!stock ? "Тамом шуд" : isFew(product) && "Кам монд")}
              </p>
              <p className="text-body-md text-text-secondary">{money(price)}</p>
              <button
                type="button"
                onClick={() => count(product)}
                className={`${dark} mt-sm h-11! px-lg!`}
              >
                Анбор<span className="sr-only">: {name}</span>
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Products({ cinema }: { cinema: Cinema }) {
  const { data, error, retry } = useLoad(
    () => get<Product[]>(`products?cinemaId=${cinema.id}`),
    [cinema.id],
  );
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [countingId, setCountingId] = useState<number>();

  useEffect(() => {
    const timer = setInterval(() => document.hidden || retry(), 30_000);
    return () => clearInterval(timer);
  });

  if (!data) return error ? <Problem text={error} retry={retry} /> : waiting;

  const active = onShelf(data);
  const hidden = data.filter(({ isActive }) => !isActive);
  const counting = data.find(({ id }) => id === countingId);
  const shelf = {
    edit: setEditing,
    count: ({ id }: Product) => setCountingId(id),
  };
  const notes = [
    ["Тамом шуд", active.filter(({ stock }) => !stock)],
    ["Кам монд", active.filter(isFew)],
  ] as const;

  return (
    <>
      {error && <Problem text={error} retry={retry} />}
      <div className="flex flex-col gap-lg sm:flex-row sm:items-start sm:justify-between">
        <dl className="flex min-w-0 flex-col gap-sm text-body-lg empty:hidden">
          {notes.map(
            ([title, products]) =>
              products.length > 0 && (
                <div key={title}>
                  <dt className="inline text-amber">{title}: </dt>
                  <dd className="inline wrap-anywhere">
                    {products.map(({ name }) => name).join("; ")}
                  </dd>
                </div>
              ),
          )}
        </dl>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className={`${white} shrink-0 sm:ml-auto`}
        >
          Маҳсулоти нав
        </button>
      </div>
      {active.length > 0 ? (
        <Shelf products={active} {...shelf} />
      ) : (
        <p role="status" className="text-body-lg text-text-secondary">
          Дар ин бар ҳоло чизе нест
        </p>
      )}
      {hidden.length > 0 && (
        <section className="mt-2xl flex flex-col gap-lg">
          <h2 className="text-title-lg text-text-secondary">Аз меню гирифташуда</h2>
          <Shelf products={hidden} {...shelf} />
        </section>
      )}

      {editing && (
        <ProductForm
          cinemaId={cinema.id}
          product={editing === "new" ? null : editing}
          reload={retry}
          close={() => setEditing(null)}
        />
      )}
      {counting && (
        <StockForm product={counting} reload={retry} close={() => setCountingId(undefined)} />
      )}
    </>
  );
}

export default function AdminProductsPage() {
  return (
    <AdminCinema title="Маҳсулот">
      {(cinema) => <Products key={cinema.id} cinema={cinema} />}
    </AdminCinema>
  );
}
