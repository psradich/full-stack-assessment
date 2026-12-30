import { useEffect, useState } from "react";
import type { Destination, Pagination } from "../../lib/types";

type State = {
  destinations: Destination[];
  pagination: Pagination | null;
  loading: boolean;
  failed: boolean;
};

export function useDestinations(query: string) {
  const [state, setState] = useState<State>({
    destinations: [],
    pagination: null,
    loading: true,
    failed: false,
  });

  useEffect(() => {
    // Cancels the previous request so a slow, stale response cannot win.
    const controller = new AbortController();
    setState((previous) => ({ ...previous, loading: true, failed: false }));

    async function load() {
      try {
        const response = await fetch(`/api/destinations?${query}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);

        const body = await response.json();
        setState({
          destinations: body.data,
          pagination: body.pagination,
          loading: false,
          failed: false,
        });
      } catch {
        if (controller.signal.aborted) return;

        setState({
          destinations: [],
          pagination: null,
          loading: false,
          failed: true,
        });
      }
    }

    load();

    return () => controller.abort();
  }, [query]);

  return state;
}
