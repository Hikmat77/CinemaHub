import { Link } from "react-router";

export default function SoonPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col items-start justify-center gap-xl px-lg lg:px-2xl">
      <p aria-hidden className="text-[120px] leading-none font-bold text-brand-red lg:text-[200px]">
        404
      </p>
      <h1 className="text-headline-lg">Саҳифа ёфт нашуд</h1>
      <Link
        to="/"
        className="inline-flex h-12 items-center rounded-md bg-primary px-2xl text-label-lg text-on-primary hover:opacity-90"
      >
        Ба саҳифаи асосӣ
      </Link>
    </main>
  );
}
