import { Check } from "lucide-react";
import PasswordField from "./PasswordField";
import Row from "./Row";

const rules: [string, RegExp][] = [
  ["8+ аломат", /.{8}/],
  ["A–Z", /[A-Z]/],
  ["a–z", /[a-z]/],
  ["0–9", /[0-9]/],
];

type Props = { label: string; value: string; change: (value: string) => void };

export default function NewPassword({ label, value, change }: Props) {
  return (
    <Row id="password" label={label}>
      <PasswordField
        id="password"
        value={value}
        change={change}
        autoComplete="new-password"
        describedBy="rules"
      />
      <ul id="rules" className="flex flex-wrap gap-x-md text-label-sm">
        {rules.map(([text, rule]) => {
          const done = rule.test(value);
          return (
            <li
              key={text}
              className={`flex items-center gap-0.5 ${done ? "" : "text-text-secondary"}`}
            >
              {done && <Check size={14} aria-label="Иҷро шуд" />}
              {text}
            </li>
          );
        })}
      </ul>
    </Row>
  );
}
