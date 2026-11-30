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

export const metadata: Metadata = {
  title: "Napas",
  description: "Check the air quality where you are and see whether you need a mask.",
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
