import { createFileRoute } from "@tanstack/react-router";
import { ServicePage, type ServiceContent } from "@/components/ServicePage";
import { buildPageMeta } from "@/lib/seo";

const content: ServiceContent = {
  heading: "Dubai to Abu Dhabi Private Chauffeur",
  intro: "Travel door to door from Dubai to Abu Dhabi with a professional chauffeur, for a meeting, a flight from AUH or a day in the capital.",
  points: ["Pickup from your home, hotel, office or airport", "One-way transfer or full-day hire", "Sedans, SUVs and vans", "Payment by cash or bank transfer"],
  faqs: [
    { q: "Can the driver wait and bring me back?", a: "Yes. Book the car for a half day or full day instead of a one-way transfer." },
    { q: "How is the price worked out?", a: "It depends on your car and route. Send your pickup and drop-off on WhatsApp for a quote." },
  ],
};

export const Route = createFileRoute("/dubai-to-abu-dhabi-chauffeur")({
  head: () =>
    buildPageMeta({
      title: "Dubai to Abu Dhabi Chauffeur Service",
      description: "Door-to-door private chauffeur from Dubai to Abu Dhabi for business trips, airport runs and day tours. Book online or on WhatsApp.",
      path: "/dubai-to-abu-dhabi-chauffeur",
    }),
  component: () => <ServicePage content={content} />,
});
