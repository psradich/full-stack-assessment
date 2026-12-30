import { useEffect, useState } from "react";
import type { Destination, Pagination } from "../../lib/types";

type State = {
  destinations: Destination[];
  pagination: Pagination | null;
  loading: boolean;
  // "invalid" means the API rejected the filters; "failed" is anything else.
  error: "invalid" | "failed" | null;
};

export function useDestinations(query: string) {
  const [state, setState] = useState<State>({
    destinations: [],
    pagination: null,
    loading: true,
    error: null,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Cancels the previous request so a slow, stale response cannot win.
    const controller = new AbortController();
    setState((previous) => ({ ...previous, loading: true, error: null }));

    async function load() {
      let status = 0;

      try {
        const response = await fetch(`/api/destinations?${query}`, {
          signal: controller.signal,
        });
        status = response.status;
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);

        const body = await response.json();
        setState({
          destinations: body.data,
          pagination: body.pagination,
          loading: false,
          error: null,
        });
      } catch {
        if (controller.signal.aborted) return;

        setState({
          destinations: [],
          pagination: null,
          loading: false,
          error: status === 400 ? "invalid" : "failed",
        });
      }
    }

    load();

    return () => controller.abort();
  }, [query, attempt]);

  const retry = () => setAttempt((previous) => previous + 1);

  return { ...state, retry };
}
