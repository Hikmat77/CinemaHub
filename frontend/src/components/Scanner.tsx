import { useEffect, useRef, useState } from "react";
import { dark } from "../styles";

const size = 480;
const pause = 1500;

export default function Scanner({ scan }: { scan: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const report = useRef(scan);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    report.current = scan;
  });

  useEffect(() => {
    let current = true;
    let stream: MediaStream | undefined;
    let timer = 0;
    let seen = { code: "", at: 0 };
    const fail = () => current && setFailed(true);

    async function open() {
      const [{ default: read }, opened] = await Promise.all([
        import("jsqr"),
        navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }),
      ]);
      stream = opened;
      if (!current) return stop();
      stream.getVideoTracks()[0].onended = fail;
      const view = video.current!;
      view.srcObject = stream;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const context = canvas.getContext("2d", { willReadFrequently: true })!;
      timer = window.setInterval(() => {
        const side = Math.min(view.videoWidth, view.videoHeight);
        if (!side) return;
        const left = (view.videoWidth - side) / 2;
        const top = (view.videoHeight - side) / 2;
        context.drawImage(view, left, top, side, side, 0, 0, size, size);
        const code = read(context.getImageData(0, 0, size, size).data, size, size, {
          inversionAttempts: "dontInvert",
        })?.data;
        if (!code) return;
        const repeated = code === seen.code && Date.now() - seen.at < pause;
        seen = { code, at: Date.now() };
        if (!repeated) report.current(code);
      }, 150);
    }

    function stop() {
      clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
    }

    setFailed(false);
    open().catch(fail);
    return () => {
      current = false;
      stop();
    };
  }, [attempt]);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[max(240px,calc(100svh-300px))] overflow-hidden rounded-lg bg-panel">
      {failed ? (
        <div
          role="alert"
          className="flex size-full flex-col items-center justify-center gap-lg p-xl text-center"
        >
          <p className="text-title-md">
            Камера кушода нашуд. Ба он иҷозат диҳед ё коди билетро нависед.
          </p>
          <button type="button" onClick={() => setAttempt(attempt + 1)} className={dark}>
            Аз нав кӯшиш кардан
          </button>
        </div>
      ) : (
        <>
          <video
            ref={video}
            autoPlay
            muted
            playsInline
            aria-label="Камера"
            className="size-full object-cover"
          />
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            className="absolute inset-[12%] fill-none stroke-primary stroke-2"
          >
            <path
              strokeLinecap="round"
              d="M1 18V7a6 6 0 0 1 6-6h11M82 1h11a6 6 0 0 1 6 6v11M99 82v11a6 6 0 0 1-6 6H82M18 99H7a6 6 0 0 1-6-6V82"
            />
          </svg>
        </>
      )}
    </div>
  );
}
