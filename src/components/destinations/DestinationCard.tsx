import type { Destination } from "../../lib/types";

export function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <article className="h-full rounded-lg border border-gray-200 p-4">
      <h2 className="text-lg font-semibold">{destination.name}</h2>
      <p className="text-sm text-gray-600">
        {destination.country} · {destination.region}
      </p>

      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt className="text-gray-600">Cost level</dt>
        <dd>{destination.costLevel}</dd>
        <dt className="text-gray-600">Daily budget</dt>
        <dd>{destination.averageDailyBudget}</dd>
        <dt className="text-gray-600">Annual visitors</dt>
        <dd>{destination.annualVisitors}</dd>
      </dl>

      <ul className="mt-3 flex flex-wrap gap-2">
        {destination.activities.map((activity) => (
          <li key={activity} className="rounded bg-gray-100 px-2 py-1 text-xs">
            {activity}
          </li>
        ))}
      </ul>
    </article>
  );
}
