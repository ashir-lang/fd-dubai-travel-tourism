import { createFileRoute } from "@tanstack/react-router";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Star, MapPin, ShieldCheck, Clock3, MessageSquareQuote } from "lucide-react";
import { useReveal } from "@/components/site";
import { buildPageMeta } from "@/lib/seo";

type Review = {
  id: number;
  name: string;
  city: string;
  rating: number;
  message: string;
};

const INITIAL_REVIEWS: Review[] = [
  {
    id: 1,
    name: "Sara M.",
    city: "Dubai",
    rating: 5,
    message:
      "The driver arrived early, the car was spotless, and the whole airport transfer was smooth and stress-free.",
  },
  {
    id: 2,
    name: "Nabil A.",
    city: "Abu Dhabi",
    rating: 5,
    message:
      "Amazing service for a family trip. We booked for a day tour and the experience felt premium from start to finish.",
  },
  {
    id: 3,
    name: "Emily R.",
    city: "Jumeirah",
    rating: 4,
    message:
      "Professional chauffeurs, great communication, and very comfortable vehicles. We would definitely book again.",
  },
];

const STORAGE_KEY = "limovia-about-reviews";

function getStoredReviews() {
  if (typeof window === "undefined") return INITIAL_REVIEWS;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return INITIAL_REVIEWS;

    const parsed = JSON.parse(saved) as Review[];
    return parsed.length ? parsed : INITIAL_REVIEWS;
  } catch {
    return INITIAL_REVIEWS;
  }
}

export const Route = createFileRoute("/about")({
  head: () =>
    buildPageMeta({
      title: "About LIMOVIA TOURISM | Luxury Chauffeur Service in Dubai",
      description:
        "Learn about LIMOVIA TOURISM, our premium chauffeur service, professional drivers, and trusted customer experience across Dubai and Abu Dhabi.",
      path: "/about",
      image: "/og-image.svg",
      keywords: [
        "about LIMOVIA TOURISM",
        "Dubai chauffeur company",
        "premium car service UAE",
        "private travel company Dubai",
        "customer reviews chauffeur Dubai",
      ],
    }),
  component: AboutPage,
});

function AboutPage() {
  useReveal();
  const [reviews, setReviews] = useState<Review[]>(getStoredReviews);
  const [form, setForm] = useState({ name: "", city: "", rating: 5, message: "" });
  const [status, setStatus] = useState<string>("");

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  }, [reviews]);

  const average = useMemo(() => {
    if (reviews.length === 0) return 0;
    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    return total / reviews.length;
  }, [reviews]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim() || !form.city.trim() || !form.message.trim()) {
      setStatus("Please complete your name, city, and feedback before submitting.");
      return;
    }

    const nextReview: Review = {
      id: Date.now(),
      name: form.name.trim(),
      city: form.city.trim(),
      rating: form.rating,
      message: form.message.trim(),
    };

    setReviews((current) => [nextReview, ...current]);
    setForm({ name: "", city: "", rating: 5, message: "" });
    setStatus("Thank you! Your feedback has been submitted successfully.");
  };

  return (
    <section className="mx-auto max-w-7xl px-6 pb-24 pt-36 md:pt-40">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="reveal">
          <div className="eyebrow">About us</div>
          <h1 className="mt-4 text-5xl md:text-7xl">
            Luxury travel, built around trust and comfort.
          </h1>
          <p className="mt-6 max-w-xl text-base text-muted-foreground">
            LIMOVIA TOURISM creates premium chauffeur and private travel experiences for business
            travelers, families, and VIP guests across Dubai and Abu Dhabi. Our focus is clear:
            punctual service, polished vehicles, and a seamless journey from pickup to final
            destination.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { label: "Years of service", value: "8+" },
              { label: "Happy clients", value: "5000+" },
              { label: "Support", value: "24/7" },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border bg-card p-5">
                <div className="font-display text-4xl text-gold">{item.value}</div>
                <div className="mt-2 text-xs uppercase tracking-[0.25em] text-muted-foreground">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="reveal overflow-hidden rounded-[30px] border bg-card shadow-gold">
          <div className="bg-gold/10 p-6">
            <div className="eyebrow">Our promise</div>
            <div className="mt-6 space-y-5">
              {[
                {
                  icon: ShieldCheck,
                  title: "Professional drivers",
                  text: "Courteous, licensed, and experienced in local city and airport routes.",
                },
                {
                  icon: Clock3,
                  title: "On-time arrivals",
                  text: "We respect your schedule with reliable pickup and arrival planning.",
                },
                {
                  icon: MapPin,
                  title: "Local expertise",
                  text: "Travel smoothly across Dubai, Abu Dhabi, and the UAE with genuine route knowledge.",
                },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex gap-4 rounded-2xl border bg-background p-4">
                  <div className="mt-1 grid h-10 w-10 place-items-center rounded-full bg-gold/15 text-gold">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg">{title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-24 reveal rounded-[30px] border bg-card p-8 md:p-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="eyebrow">Customer ratings</div>
            <h2 className="mt-3 text-4xl md:text-5xl">What clients say about us</h2>
          </div>
          <div className="flex items-center gap-4 rounded-full border bg-background px-4 py-2">
            <div className="flex items-center gap-1 text-gold">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className={`h-5 w-5 ${index < Math.round(average) ? "fill-current" : "text-muted-foreground/40"}`}
                />
              ))}
            </div>
            <div className="text-sm font-medium text-foreground">{average.toFixed(1)} / 5</div>
            <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
              {reviews.length} reviews
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {reviews.map((review) => (
            <div key={review.id} className="rounded-2xl border bg-background p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-lg">{review.name}</div>
                  <div className="mt-1 flex items-center gap-1 text-xs uppercase tracking-[0.25em] text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {review.city}
                  </div>
                </div>
                <div className="flex items-center gap-1 text-gold">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={`${review.id}-${index}`}
                      className={`h-4 w-4 ${index < review.rating ? "fill-current" : "text-muted-foreground/30"}`}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">“{review.message}”</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-24 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="reveal rounded-[30px] border bg-card p-8">
          <div className="eyebrow">Why choose us</div>
          <h3 className="mt-4 text-3xl">Customer-first travel service</h3>
          <div className="mt-8 space-y-6 text-sm text-muted-foreground">
            <div className="flex gap-3">
              <MessageSquareQuote className="mt-1 h-5 w-5 text-gold" />
              <p>
                We listen closely to every booking request and tailor the trip around your plan,
                schedule, and preferences.
              </p>
            </div>
            <div className="flex gap-3">
              <MessageSquareQuote className="mt-1 h-5 w-5 text-gold" />
              <p>
                Our service combines elegance, safety, and practical support, so every journey feels
                effortless, polished, and personal.
              </p>
            </div>
            <div className="flex gap-3">
              <MessageSquareQuote className="mt-1 h-5 w-5 text-gold" />
              <p>
                From airport transfers to boutique tours, we create premium experiences designed to
                reduce stress and increase comfort.
              </p>
            </div>
          </div>
        </div>

        <div className="reveal rounded-[30px] border bg-card p-8 md:p-10">
          <div className="eyebrow">Feedback form</div>
          <h2 className="mt-3 text-4xl">Share your experience</h2>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs uppercase tracking-[0.25em] text-muted-foreground">
                  Your name
                </span>
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, name: event.target.value }))
                  }
                  className="w-full rounded-xl border bg-background px-4 py-3 text-foreground outline-none transition focus:border-gold"
                  placeholder="Enter your full name"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs uppercase tracking-[0.25em] text-muted-foreground">
                  City
                </span>
                <input
                  value={form.city}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, city: event.target.value }))
                  }
                  className="w-full rounded-xl border bg-background px-4 py-3 text-foreground outline-none transition focus:border-gold"
                  placeholder="e.g. Dubai"
                />
              </label>
            </div>

            <div>
              <span className="mb-3 block text-xs uppercase tracking-[0.25em] text-muted-foreground">
                Your rating
              </span>
              <div className="flex gap-2">
                {Array.from({ length: 5 }).map((_, index) => {
                  const starValue = index + 1;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      onClick={() => setForm((current) => ({ ...current, rating: starValue }))}
                      aria-label={`Rate ${starValue} star${starValue > 1 ? "s" : ""}`}
                      className="rounded-full p-1 transition hover:scale-110"
                    >
                      <Star
                        className={`h-7 w-7 ${starValue <= form.rating ? "fill-current text-gold" : "text-muted-foreground/40"}`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block">
              <span className="mb-2 block text-xs uppercase tracking-[0.25em] text-muted-foreground">
                Your feedback
              </span>
              <textarea
                value={form.message}
                onChange={(event) =>
                  setForm((current) => ({ ...current, message: event.target.value }))
                }
                rows={5}
                className="w-full rounded-xl border bg-background px-4 py-3 text-foreground outline-none transition focus:border-gold"
                placeholder="Tell us about your experience with our chauffeur service and private tours..."
              />
            </label>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                className="rounded-full bg-gold-gradient px-8 py-3 text-xs font-semibold uppercase tracking-[0.3em] text-primary-foreground shadow-gold transition-transform hover:-translate-y-0.5"
              >
                Submit feedback
              </button>
              {status && <p className="text-sm text-gold">{status}</p>}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
