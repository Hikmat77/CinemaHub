import type { ReactNode } from "react";

type Props = { id: string; label: string; link?: ReactNode; children: ReactNode };

export default function Row({ id, label, link, children }: Props) {
  return (
    <div className="flex min-w-0 flex-col gap-sm">
      <div className="flex flex-wrap items-center justify-between gap-x-md">
        <label htmlFor={id} className="text-label-lg">
          {label}
        </label>
        {link}
      </div>
      {children}
    </div>
  );
}
