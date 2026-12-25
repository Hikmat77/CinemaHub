import { Link } from "react-router";

const steps = ["Ҷойҳо", "Фармоиш", "Пардохт"];

export default function Steps({ current, seats }: { current?: number; seats?: string }) {
  return (
    <header
      className={`sticky top-0 z-20 border-b border-border bg-background ${current ? "hidden lg:block" : ""}`}
    >
      <div className="mx-auto grid h-[71px] max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center px-lg lg:px-2xl">
        <Link to="/" className="justify-self-start text-title-lg tracking-tight text-brand-red">
          CinemaHub
        </Link>
        {current && (
          <ol aria-label="Қадамҳо" className="flex gap-xl text-label-lg text-text-secondary">
            {steps.map((step, index) => {
              const text = `${index + 1}. ${step}`;
              return (
                <li
                  key={step}
                  aria-current={index + 1 === current ? "step" : undefined}
                  className="border-b-2 border-transparent py-xs aria-[current=step]:border-brand-red aria-[current=step]:text-primary"
                >
                  {!index && seats ? (
                    <Link to={seats} className="-my-md inline-block py-md hover:text-primary">
                      {text}
                    </Link>
                  ) : (
                    text
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </header>
  );
}
