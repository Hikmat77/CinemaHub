import gsap from "gsap";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import Doors from "../components/Doors";
import HomeFilms from "../components/HomeFilms";
import { hasWebgl, lite } from "../webgl";

const Entrance = lazy(() => import("../components/Entrance"));

export default function HomePage() {
  const track = useRef<HTMLElement>(null);
  const walk = useRef<AbortController>(null);
  const [in3d, setIn3d] = useState(hasWebgl);
  const navigate = useNavigate();

  useEffect(() => () => walk.current?.abort(), []);

  function enter() {
    if (!in3d) return navigate("/movies");

    const end = track.current!.offsetTop + track.current!.offsetHeight - innerHeight;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return scrollTo(0, end);

    walk.current?.abort();
    const stop = (walk.current = new AbortController());
    const position = { y: scrollY };
    const move = gsap.to(position, {
      y: end,
      duration: 9,
      ease: "power1.inOut",
      onUpdate: () => scrollTo({ top: position.y, behavior: "instant" }),
      onComplete: () => stop.abort(),
    });
    stop.signal.addEventListener("abort", () => move.kill());
    for (const type of ["wheel", "touchstart", "keydown", "pointerdown"])
      addEventListener(type, () => stop.abort(), { signal: stop.signal, passive: true });
  }

  return (
    <main>
      <section ref={track} className={`relative ${in3d ? "h-[680vh]" : ""}`}>
        <div className="sticky top-[72px] h-[calc(100svh-72px)] overflow-hidden">
          {in3d ? (
            <Suspense fallback={null}>
              <Entrance track={track} lite={lite} fallback={() => setIn3d(false)} />
            </Suspense>
          ) : (
            <Doors />
          )}
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[calc(100svh-72px)] flex-col justify-end">
          <div className="pointer-events-auto flex min-h-[31%] items-end">
            <div className="mx-auto flex w-full max-w-[1280px] flex-col justify-between gap-xl px-lg py-xl lg:flex-row lg:items-end lg:gap-2xl lg:px-2xl lg:py-3xl">
              <div className="flex max-w-[576px] flex-col gap-md">
                <h1 className="text-display-lg-mobile text-shadow-lg/60 lg:text-display-lg">
                  Аввал бинед, баъд шинед
                </h1>
                <p className="text-body-lg text-shadow-md/80">
                  Экранро аз курсии худ пеш аз харидани билет нигоҳ кунед.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-md lg:gap-lg">
                <button
                  type="button"
                  onClick={enter}
                  className="h-12 grow rounded-md bg-primary px-xl text-label-lg text-on-primary hover:opacity-90 lg:px-2xl"
                >
                  Даромадан ба кино
                </button>
                <Link
                  to="/movies"
                  className="inline-flex h-12 grow items-center justify-center rounded-md border border-border-strong bg-surface-elevated px-xl text-label-lg hover:border-text-secondary lg:px-2xl"
                >
                  Ба филмҳо
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      <HomeFilms />
    </main>
  );
}
