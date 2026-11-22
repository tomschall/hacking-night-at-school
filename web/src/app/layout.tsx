import type { Metadata } from "next";
import "@fontsource-variable/figtree";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { event } from "@/content/event";

const description = `${event.date.label}, ${event.date.time} · ${event.venue.name}, ${event.venue.room}. ${event.subheadline}`;

export const metadata: Metadata = {
  title: `${event.name} · ${event.date.short} · gibb Bern`,
  description,
  applicationName: event.name,
  authors: [{ name: "OK HackingNight@School" }],
  openGraph: {
    type: "website",
    locale: "de_CH",
    title: event.headline,
    description,
    siteName: event.name,
  },
  formatDetection: { telephone: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de-CH">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-1 focus:left-1 focus:z-50 focus:rounded-pill focus:bg-accent focus:px-2 focus:py-1 focus:font-semibold focus:text-fg-on-accent"
        >
          Zum Inhalt springen
        </a>
        {children}
      </body>
    </html>
  );
}
