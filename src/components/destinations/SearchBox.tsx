import { useDebouncedInput } from "./useDebouncedInput";

type Props = {
  value: string;
  onSearch: (value: string) => void;
};

export function SearchBox({ value, onSearch }: Props) {
  const [text, setText] = useDebouncedInput(value, onSearch);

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
