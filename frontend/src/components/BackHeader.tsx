import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router";

type Props = {
  title: string;
  to: string;
  text?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
};

export default function BackHeader({ title, to, text, aside, children }: Props) {
  const navigate = useNavigate();
  const Title = children ? "h1" : "span";

  return (
    <header
      className={`sticky top-0 z-20 border-b border-border bg-background ${children ? "" : "lg:hidden"}`}
    >
      <div className="mx-auto flex h-[71px] max-w-[1280px] items-center gap-md px-lg lg:gap-lg lg:px-2xl">
        <button
          type="button"
          aria-label="Бозгашт"
          onClick={() => (history.state?.idx ? navigate(-1) : navigate(to, { replace: true }))}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-sm border border-border-strong bg-surface-elevated hover:border-text-secondary"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex min-w-0 grow flex-col">
          <Title className="truncate text-title-md lg:text-title-lg">{title}</Title>
          {text && (
            <p className="text-label-sm text-text-secondary tabular-nums lg:text-body-md">{text}</p>
          )}
        </div>
        {aside}
        {children}
      </div>
    </header>
  );
}
