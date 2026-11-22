import { event } from "@/content/event";
import { ModalProvider } from "@/components/modals/modal-provider";
import { Navbar } from "@/components/sections/navbar";
import { Hero } from "@/components/sections/hero";
import { About } from "@/components/sections/about";
import { Agenda } from "@/components/sections/agenda";
import { PitchWall } from "@/components/sections/pitch-wall";
import { CtaBand } from "@/components/sections/cta-band";
import { Organizers } from "@/components/sections/organizers";

/** schema.org/Event → rich results in search engines */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: event.name,
  description: event.subheadline,
  startDate: event.date.startIso,
  endDate: event.date.endIso,
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  isAccessibleForFree: true,
  location: {
    "@type": "Place",
    name: `${event.venue.name}, ${event.venue.room}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: event.venue.street,
      postalCode: event.venue.zip,
      addressLocality: event.venue.city,
      addressCountry: "CH",
    },
  },
  organizer: {
    "@type": "Organization",
    name: event.venue.name,
    url: event.postal.webUrl,
  },
};

export default function Home() {
  return (
    <ModalProvider>
      <script
        type="application/ld+json"
        // static, trusted JSON (escaped "<")
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <Agenda />
        <PitchWall />
        <CtaBand />
      </main>
      <Organizers />
    </ModalProvider>
  );
}
