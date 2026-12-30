import { useEffect, useState } from "react";
import type { FilterOptions } from "../../lib/types";

const none: FilterOptions = { regions: [], activities: [], costLevels: [] };

// If this fails the dropdowns only offer "All", and the results still load.
export function useFilterOptions() {
  const [options, setOptions] = useState(none);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch("/api/destinations/filters", {
          signal: controller.signal,
        });
        if (response.ok) setOptions(await response.json());
      } catch (error) {
        if (!controller.signal.aborted) console.error(error);
      }
    }

    load();

    return () => controller.abort();
  }, []);

  return options;
}
