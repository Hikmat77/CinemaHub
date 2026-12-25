import type { ReactNode } from "react";
import Doors from "./Doors";

type Props = {
  title: string;
  text: string;
  stub: ReactNode;
  children: ReactNode;
  opened?: () => void;
  wide?: boolean;
};

export default function Entry({ title, text, stub, children, opened, wide }: Props) {
  return (
    <main className="relative isolate overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 opacity-85">
          <Doors opened={opened} />
        </div>
        <div
          className={`absolute inset-0 bg-linear-to-t from-background to-transparent lg:from-background/70 transition-opacity duration-300 ${opened ? "opacity-0" : ""}`}
        />
      </div>
      <div className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1280px] flex-col justify-end px-lg pt-[160px] pb-lg sm:items-center sm:justify-center sm:py-2xl lg:pt-[11vw] lg:pb-lg">
        <div
          inert={!!opened}
          className={`w-full transition duration-200 ${wide ? "sm:w-[600px]" : "sm:w-[380px]"} ${opened ? "scale-95 opacity-0" : ""}`}
        >
          <section className="entry-main flex flex-col gap-xl rounded-t-lg border-b-2 border-dashed border-border-strong bg-panel/75 p-xl backdrop-blur-md">
            <div className="flex flex-col gap-xs">
              <h1 className="text-headline-lg">{title}</h1>
              <p className="text-body-md text-text-secondary">{text}</p>
            </div>
            {children}
          </section>
          <div className="entry-stub flex min-h-[84px] flex-wrap items-center justify-between gap-x-md gap-y-xs rounded-b-lg bg-panel/75 px-xl py-lg backdrop-blur-md">
            {stub}
          </div>
        </div>
      </div>
    </main>
  );
}
