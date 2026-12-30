import { Suspense } from "react";
import { DestinationBrowser } from "../components/destinations/DestinationBrowser";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="mb-6 text-2xl font-bold">
        Project Expedition Destinations
      </h1>
      {/* useSearchParams needs a Suspense boundary. */}
      <Suspense fallback={<p>Loading destinations…</p>}>
        <DestinationBrowser />
      </Suspense>
    </main>
  );
}
