"use client";

import { useSyncExternalStore } from "react";
import Logo from "./Logo";

// Tells people they can save Napas to their home screen.
// Hidden when Napas is already running from the home screen ("standalone" mode).

const STANDALONE = "(display-mode: standalone)";

function isInstalled(): boolean {
  // iPhone Safari also has its own older flag, navigator.standalone.
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return window.matchMedia(STANDALONE).matches || iosStandalone;
}

// Lets React re-check if the display mode changes.
function subscribe(onChange: () => void) {
  const query = window.matchMedia(STANDALONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export default function InstallHint() {
  // useSyncExternalStore reads a browser value safely. The third argument is the value
  // used when the page is pre-built (no browser yet): assume "not installed".
  const installed = useSyncExternalStore(subscribe, isInstalled, () => false);
  if (installed) return null;

  return (
    <div className="flex items-start gap-3 rounded-2xl bg-sky-soft p-4 text-left text-sm">
      <Logo size={36} />
      <div>
        <p className="font-semibold">Save Napas as an app</p>
        <p className="text-muted">
          On iPhone, open Napas in Safari, tap <Key>Share</Key> then <Key>Add to Home Screen</Key>.
          It opens full screen, like any other app.
        </p>
      </div>
    </div>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return (
    <span className="whitespace-nowrap rounded-md border border-border bg-surface px-1.5 font-medium text-foreground">
      {children}
    </span>
  );
}
