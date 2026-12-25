export default function Problem({ text, retry }: { text: string; retry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-lg">
      <p className="text-title-lg">{text}</p>
      <button
        type="button"
        onClick={retry}
        className="h-12 rounded-md bg-primary px-2xl text-label-lg text-on-primary hover:opacity-90"
      >
        Аз нав кӯшиш кардан
      </button>
    </div>
  );
}
