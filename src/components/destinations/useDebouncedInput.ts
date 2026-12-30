import { useEffect, useRef, useState } from "react";

const DELAY_MS = 300;

// Local text for an input that commits after a pause in typing. It also follows
// outside changes to the value, such as the Back button or "Clear all".
export function useDebouncedInput(
  value: string,
  onCommit: (value: string) => void,
) {
  const [text, setText] = useState(value);
  const sent = useRef(value);

  useEffect(() => {
    if (value !== sent.current) {
      sent.current = value;
      setText(value);
    }
  }, [value]);

  useEffect(() => {
    if (text === sent.current) return;

    const timer = setTimeout(() => {
      sent.current = text;
      onCommit(text);
    }, DELAY_MS);

    return () => clearTimeout(timer);
  }, [text, onCommit]);

  return [text, setText] as const;
}
