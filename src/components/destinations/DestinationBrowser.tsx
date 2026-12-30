"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { updateParams } from "../../lib/urlParams";
import { DestinationCard } from "./DestinationCard";
import { Filters } from "./Filters";
import { Pagination } from "./Pagination";
import { SearchBox } from "./SearchBox";
import { useDestinations } from "./useDestinations";

// The URL holds the search, filters and page, so refresh, Back and shared links work.
export function DestinationBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const { destinations, pagination, loading, error, retry } =
    useDestinations(query);

  const hrefFor = useCallback(
    (changes: Record<string, string>) => {
      const next = updateParams(query, changes);
      return next ? `${pathname}?${next}` : pathname;
    },
    [pathname, query],
  );

  // Replace while typing so Back does not step through every partial value.
  const onType = useCallback(
    (changes: Record<string, string>) =>
      router.replace(hrefFor(changes), { scroll: false }),
    [router, hrefFor],
  );
  const onSearch = useCallback(
    (search: string) => onType({ search }),
    [onType],
  );
  const onSelect = (changes: Record<string, string>) =>
    router.push(hrefFor(changes), { scroll: false });

  const onPageChange = (page: number) =>
    router.push(hrefFor({ page: page > 1 ? String(page) : "" }));

  return (
    <>
      <SearchBox value={searchParams.get("search") ?? ""} onSearch={onSearch} />
      <Filters
        params={new URLSearchParams(query)}
        onSelect={onSelect}
        onType={onType}
        onClear={() => router.push(pathname, { scroll: false })}
      />

      <p role="status" className="my-4 text-sm text-gray-600">
        {loading
          ? "Loading destinations…"
          : error === "invalid"
            ? "Adjust your filters to see results."
            : error === "failed"
              ? "Could not load destinations."
              : pagination?.total === 0
                ? "No destinations match your filters."
                : `${pagination?.total} ${pagination?.total === 1 ? "destination" : "destinations"}`}
      </p>

      {error === "failed" && (
        <button type="button" onClick={retry} className="mb-4 underline">
          Retry
        </button>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {destinations.map((destination) => (
          <li key={destination.id}>
            <DestinationCard destination={destination} />
          </li>
        ))}
      </ul>

      {pagination && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onChange={onPageChange}
        />
      )}
    </>
  );
}
