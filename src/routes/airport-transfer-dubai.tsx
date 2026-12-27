import { createFileRoute } from "@tanstack/react-router";
import { ServicePage, type ServiceContent } from "@/components/ServicePage";
import { buildPageMeta } from "@/lib/seo";

const content: ServiceContent = {
  heading: "Dubai Airport Transfer with Private Chauffeur",
  intro: "Land at Dubai (DXB) or Abu Dhabi (AUH) and your chauffeur meets you at arrivals. Choose a sedan, SUV or van and book online or on WhatsApp at any time.",
  points: ["Flight tracking, so your pickup adjusts to delays", "Meet and greet at arrivals", "Help with your luggage", "Payment by cash or bank transfer"],
  faqs: [
    { q: "Can I book a pickup late at night?", a: "Yes. Airport transfers run 24 hours a day, 7 days a week." },
    { q: "What happens if my flight is late?", a: "We track your flight and adjust the pickup time. Add your flight number when you book." },
  ],
};

export const Route = createFileRoute("/airport-transfer-dubai")({
  head: () =>
    buildPageMeta({
      title: "Dubai Airport Transfer with Chauffeur (DXB)",
      description: "Private DXB and AUH airport pickup and drop-off with a chauffeur, 24/7. Flight tracking, meet and greet and luggage help.",
      path: "/airport-transfer-dubai",
    }),
  component: () => <ServicePage content={content} />,
});
