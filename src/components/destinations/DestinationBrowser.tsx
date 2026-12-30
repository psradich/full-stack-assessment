"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { updateParams } from "../../lib/urlParams";
import { DestinationCard } from "./DestinationCard";
import { Pagination } from "./Pagination";
import { SearchBox } from "./SearchBox";
import { useDestinations } from "./useDestinations";

// The URL holds the search and page, so refresh, Back and shared links work.
export function DestinationBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const { destinations, pagination, loading, failed } = useDestinations(query);

  const hrefFor = useCallback(
    (changes: Record<string, string>) => {
      const next = updateParams(query, changes);
      return next ? `${pathname}?${next}` : pathname;
    },
    [pathname, query],
  );

  // Replace while typing so Back does not step through every partial search.
  const onSearch = useCallback(
    (search: string) => router.replace(hrefFor({ search }), { scroll: false }),
    [router, hrefFor],
  );

  const onPageChange = (page: number) =>
    router.push(hrefFor({ page: page > 1 ? String(page) : "" }));

  return (
    <>
      <SearchBox value={searchParams.get("search") ?? ""} onSearch={onSearch} />

      <p role="status" className="my-4 text-sm text-gray-600">
        {loading
          ? "Loading destinations…"
          : failed
            ? "Could not load destinations."
            : pagination?.total === 0
              ? "No destinations match your search."
              : `${pagination?.total} destinations`}
      </p>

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
