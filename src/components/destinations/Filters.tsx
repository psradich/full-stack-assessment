import { useCallback } from "react";
import { useDebouncedInput } from "./useDebouncedInput";
import { useFilterOptions } from "./useFilterOptions";

const SORTS = [
  { value: "", label: "Name (A to Z)" },
  { value: "name:desc", label: "Name (Z to A)" },
  { value: "averageDailyBudget:asc", label: "Daily budget (low to high)" },
  { value: "averageDailyBudget:desc", label: "Daily budget (high to low)" },
  { value: "annualVisitors:desc", label: "Most visited" },
  { value: "annualVisitors:asc", label: "Least visited" },
];

const controlClass = "w-full rounded border border-gray-400 bg-white px-3 py-2";

type Props = {
  params: URLSearchParams;
  onSelect: (changes: Record<string, string>) => void;
  onType: (changes: Record<string, string>) => void;
  onClear: () => void;
};

export function Filters({ params, onSelect, onType, onClear }: Props) {
  const options = useFilterOptions();
  const get = (key: string) => params.get(key) ?? "";

  const sort = get("sort");
  const order = get("order") || "asc";
  const sortValue =
    !sort || (sort === "name" && order === "asc") ? "" : `${sort}:${order}`;

  const min = get("minBudget");
  const max = get("maxBudget");
  const badRange = min !== "" && max !== "" && Number(min) > Number(max);

  const selects = [
    { key: "region", label: "Region", values: options.regions },
    { key: "costLevel", label: "Cost level", values: options.costLevels },
    { key: "activity", label: "Activity", values: options.activities },
  ];

  return (
    <fieldset className="mt-4">
      <legend className="sr-only">Filter and sort</legend>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {selects.map(({ key, label, values }) => (
          <label key={key} className="block text-sm font-medium">
            {label}
            <select
              value={get(key)}
              onChange={(event) => onSelect({ [key]: event.target.value })}
              className={controlClass}
            >
              <option value="">All</option>
              {values.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        ))}

        <BudgetInput
          name="minBudget"
          label="Minimum daily budget"
          value={min}
          onType={onType}
        />
        <BudgetInput
          name="maxBudget"
          label="Maximum daily budget"
          value={max}
          onType={onType}
        />

        <label className="block text-sm font-medium">
          Sort by
          <select
            value={sortValue}
            onChange={(event) => {
              const [nextSort = "", nextOrder = ""] =
                event.target.value.split(":");
              onSelect({ sort: nextSort, order: nextOrder });
            }}
            className={controlClass}
          >
            {SORTS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {badRange && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          The minimum budget is higher than the maximum.
        </p>
      )}

      {params.toString() && (
        <button type="button" onClick={onClear} className="mt-3 underline">
          Clear all
        </button>
      )}
    </fieldset>
  );
}

type BudgetProps = {
  name: "minBudget" | "maxBudget";
  label: string;
  value: string;
  onType: (changes: Record<string, string>) => void;
};

function BudgetInput({ name, label, value, onType }: BudgetProps) {
  const commit = useCallback(
    (next: string) => onType({ [name]: next }),
    [name, onType],
  );
  const [text, setText] = useDebouncedInput(value, commit);

  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        inputMode="numeric"
        value={text}
        // Whole numbers only, within what the API accepts.
        onChange={(event) =>
          setText(event.target.value.replace(/\D/g, "").slice(0, 6))
        }
        className={controlClass}
      />
    </label>
  );
}
