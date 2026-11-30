import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const DESCRIPTION = "Check the air quality where you are and see whether you need a mask.";

export const metadata: Metadata = {
  // The live address. Link previews need full URLs, e.g. for the preview image.
  metadataBase: new URL("https://napas-chi.vercel.app"),
  title: "Napas",
  description: DESCRIPTION,
  // Link previews on LinkedIn, email, chat. The image is app/opengraph-image.png.
  openGraph: {
    title: "Napas: breathe easy",
    description: DESCRIPTION,
    url: "/",
    siteName: "Napas",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  // iPhone "Add to Home Screen" settings: the name under the icon and the status bar style.
  // The icon itself comes from app/apple-icon.png (Next.js adds the tag for us).
  appleWebApp: {
    capable: true,
    title: "Napas",
    statusBarStyle: "default",
  },
};

// Colors the browser's top bar to match the page background.
export const viewport: Viewport = {
  themeColor: "#f6fafb",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
