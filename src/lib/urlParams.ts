// Returns the query string after applying changes. Empty values are removed, and
// changing anything other than the page goes back to page 1.
export function updateParams(
  current: string,
  changes: Record<string, string>,
): string {
  const params = new URLSearchParams(current);

  if (!("page" in changes)) params.delete("page");

  for (const [key, value] of Object.entries(changes)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }

  return params.toString();
}
