import { Search } from "lucide-react";
import { useEffect, useRef } from "react";
import { field } from "../styles";

type Props = {
  value: string;
  placeholder: string;
  label: string;
  maxLength: number;
  search: (text: string) => void;
};

export default function SearchField({ value, placeholder, label, maxLength, search }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef(0);

  useEffect(() => {
    if (!timer.current && input.current!.value.trim() !== value) input.current!.value = value;
  }, [value]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function type() {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = 0;
      search(input.current!.value.trim());
    }, 300);
  }

  return (
    <div className="relative md:w-[420px]">
      <Search
        size={20}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-lg -translate-y-1/2 text-text-secondary"
      />
      <input
        ref={input}
        type="search"
        defaultValue={value}
        onChange={type}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-label={label}
        className={`${field} pl-3xl`}
      />
    </div>
  );
}
