import { createFileRoute } from "@tanstack/react-router";
import { ServicePage, type ServiceContent } from "@/components/ServicePage";
import { buildPageMeta } from "@/lib/seo";

const content: ServiceContent = {
  heading: "Hourly Chauffeur Hire in Dubai",
  intro: "Keep a car and driver with you for meetings, shopping, events or sightseeing. Hourly hire starts at 2 hours, with half-day and full-day rates.",
  points: ["Hourly hire from 2 hours", "Half day is up to 6 hours, full day up to 12 hours", "Rates are shown on each car card below", "Payment by cash or bank transfer"],
  faqs: [
    { q: "What is the minimum booking?", a: "Hourly hire starts at 2 hours." },
    { q: "Can I make several stops?", a: "Yes. The car and chauffeur stay with you for the time you book." },
  ],
};

export const Route = createFileRoute("/hourly-chauffeur-dubai")({
  head: () =>
    buildPageMeta({
      title: "Hourly Chauffeur Hire in Dubai",
      description: "Hire a car with driver in Dubai by the hour (minimum 2 hours), half day or full day. See our fleet and book online or on WhatsApp.",
      path: "/hourly-chauffeur-dubai",
    }),
  component: () => <ServicePage content={content} />,
});
