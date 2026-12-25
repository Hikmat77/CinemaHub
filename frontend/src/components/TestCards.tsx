const cards = [
  ["ok", "Пардохт мегузарад"],
  ["fail", "Пардохт рад мешавад"],
];

export default function TestCards({
  value,
  choose,
}: {
  value: string;
  choose: (value: string) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-sm">
      <legend className="mb-sm text-label-lg">Пардохти тестӣ</legend>
      <div className="grid grid-cols-2 gap-sm">
        {cards.map(([card, text]) => (
          <label
            key={card}
            className="flex min-h-12 cursor-pointer items-center justify-center rounded-sm border border-border-strong bg-surface-elevated p-sm text-center text-label-lg has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name="card"
              value={card}
              checked={value === card}
              onChange={() => choose(card)}
              className="sr-only"
            />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
