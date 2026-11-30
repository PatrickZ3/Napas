// The web app manifest: tells phones how Napas should look once it's saved to the home screen.
// Next.js turns this into /manifest.webmanifest and adds the <link> tag for us.
// Docs: https://developer.mozilla.org/docs/Web/Manifest
import type { MetadataRoute } from "next";

// Build this once, as a plain file (the app has no server).
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Napas",
    short_name: "Napas",
    description: "Check the air quality where you are and see whether you need a mask.",
    start_url: "/",
    display: "standalone", // open full screen, without the browser's address bar
    background_color: "#f6fafb", // shown for a moment while the app opens
    theme_color: "#f6fafb",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
