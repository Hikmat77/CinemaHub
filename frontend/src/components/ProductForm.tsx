import { useState, type FormEvent } from "react";
import { send, type Product } from "../api";
import { dark, field, white } from "../styles";
import BarDrawing from "./BarDrawing";
import Dialog from "./Dialog";
import Row from "./Row";

const categories: Record<Product["category"], string> = {
  Popcorn: "Попкорн",
  Combo: "Комбо",
  Drink: "Нӯшокӣ",
  Snack: "Хӯриш",
};

type Props = {
  cinemaId: number;
  product: Product | null;
  reload: () => void;
  close: () => void;
};

export default function ProductForm({ cinemaId, product, reload, close }: Props) {
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState<Product["category"]>(product?.category ?? "Popcorn");
  const [price, setPrice] = useState(product ? String(product.price).replace(".", ",") : "");
  const [stock, setStock] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(isActive: boolean) {
    setBusy(true);
    setError("");
    const body = { name: name.trim(), category, price: Number(price.replace(",", ".")) || 0 };
    try {
      if (product) await send("PUT", `products/${product.id}`, { ...body, isActive });
      else await send("POST", "products", { ...body, cinemaId, stock: Number(stock) });
      close();
      reload();
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <Dialog title={product ? "Таҳрири маҳсулот" : "Маҳсулоти нав"} close={close}>
      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          save(product?.isActive ?? true);
        }}
        noValidate
        className="flex flex-col gap-lg"
      >
        <div className="flex h-[112px] items-end border-b-[6px] border-seat-free">
          <BarDrawing product={{ name, category, stock: 1 }} />
        </div>
        <Row id="name" label="Ном">
          <input
            id="name"
            autoComplete="off"
            maxLength={150}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={field}
          />
        </Row>
        <Row id="category" label="Категория">
          <select
            id="category"
            value={category}
            onChange={(event) => setCategory(event.target.value as Product["category"])}
            className={field}
          >
            {Object.entries(categories).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </Row>
        <div className="grid grid-cols-2 gap-lg">
          <Row id="price" label="Нарх, сомонӣ">
            <input
              id="price"
              inputMode="decimal"
              autoComplete="off"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className={field}
            />
          </Row>
          {!product && (
            <Row id="stock" label="Анбор, дона">
              <input
                id="stock"
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                value={stock}
                onChange={(event) => setStock(event.target.value.replace(/\D/g, ""))}
                className={field}
              />
            </Row>
          )}
        </div>
        {error && (
          <p role="alert" className="text-label-lg text-brand-red">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-md *:grow">
          <button type="submit" disabled={busy} className={white}>
            Нигоҳ доштан
          </button>
          {product && (
            <button
              type="button"
              disabled={busy}
              onClick={() => save(!product.isActive)}
              className={dark}
            >
              {product.isActive ? "Аз меню гирифтан" : "Ба меню баргардонидан"}
            </button>
          )}
        </div>
      </form>
    </Dialog>
  );
}
