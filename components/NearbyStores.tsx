"use client";

import { useEffect, useState } from "react";
import type { Place } from "@/lib/geocoding";
import { fetchNearbyStores, mapsLink, type Store } from "@/lib/nearbyStores";

type StoresState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; stores: Store[] };

// Real stores near the location, from OpenStreetMap. Only shown once the
// "Where to get masks" section is opened (see MoreDetails), so we never search for nothing.
export default function NearbyStores({ place }: { place: Place }) {
  const [state, setState] = useState<StoresState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0); // bumped by "Try again"

  useEffect(() => {
    const controller = new AbortController(); // cancels the search if the user leaves

    fetchNearbyStores(place.latitude, place.longitude, controller.signal)
      .then((stores) => setState({ status: "ready", stores }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return; // the user left; nothing to show
        console.warn("Store search failed; showing the general list only.", error);
        setState({ status: "error" });
      });

    return () => controller.abort();
  }, [place.latitude, place.longitude, attempt]);

  const near =
    place.name === "Your location"
      ? "you"
      : place.name === "Your last location"
        ? "your last location"
        : place.name;

  if (state.status === "loading") {
    return <p className="text-muted">Looking for stores near {near}…</p>;
  }
  if (state.status === "error") {
    return (
      <p className="text-muted">
        Couldn&rsquo;t load nearby stores right now.{" "}
        <button
          type="button"
          onClick={() => {
            setState({ status: "loading" });
            setAttempt((n) => n + 1);
          }}
          className="py-1 font-medium text-primary underline"
        >
          Try again
        </button>
      </p>
    );
  }
  if (state.stores.length === 0) {
    return <p className="text-muted">No pharmacies or hardware stores found within 3 km.</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      <p>
        Places near {near} that often sell masks.{" "}
        <span className="font-medium">Call ahead to check they have N95s.</span>
      </p>
      <ul className="flex flex-col divide-y divide-border">
        {state.stores.map((store) => (
          <li key={store.id} className="flex items-center justify-between gap-3 py-2">
            <span className="min-w-0">
              <span className="font-medium">{store.name}</span>
              <span className="text-muted"> · {formatDistance(store.distanceKm)}</span>
              <span className="block text-muted">
                {store.kind}
                {store.address && ` · ${store.address}`}
              </span>
            </span>
            <a
              href={mapsLink(store)}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 px-1 py-2 text-primary underline"
            >
              Open in Maps
            </a>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">
        Store data ©{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          OpenStreetMap contributors
        </a>
      </p>
    </div>
  );
}

// 0.43 → "430 m", 2.1 → "2.1 km"
function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 100) * 10} m` : `${km.toFixed(1)} km`;
}
