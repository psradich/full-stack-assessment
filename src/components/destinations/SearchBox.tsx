import { useEffect, useRef, useState } from "react";

const DELAY_MS = 300;

type Props = {
  value: string;
  onSearch: (value: string) => void;
};

export function SearchBox({ value, onSearch }: Props) {
  const [text, setText] = useState(value);
  const sent = useRef(value);

  // Follow outside changes to the URL, such as the Back button.
  useEffect(() => {
    if (value !== sent.current) {
      sent.current = value;
      setText(value);
    }
  }, [value]);

  // Wait for a pause in typing before searching.
  useEffect(() => {
    if (text === sent.current) return;

    const timer = setTimeout(() => {
      sent.current = text;
      onSearch(text);
    }, DELAY_MS);

    return () => clearTimeout(timer);
  }, [text, onSearch]);

  return (
    <label className="block max-w-md">
      <span className="mb-1 block text-sm font-medium">
        Search by name or country
      </span>
      <input
        type="search"
        value={text}
        maxLength={100}
        onChange={(event) => setText(event.target.value)}
        className="w-full rounded border border-gray-400 px-3 py-2"
      />
    </label>
  );
}
