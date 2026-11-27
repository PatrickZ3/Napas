import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build the app as plain HTML/CSS/JS files (in the `out` folder).
  // There is no server: the user's phone runs the app and fetches the data itself.
  output: "export",

  // Lets Turbopack (Next.js's bundler) process our CSS with Tailwind.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
