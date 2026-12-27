import { Link } from "@tanstack/react-router";
import { cars } from "@/lib/cars";
import { wa } from "@/lib/cars";
import { CarCard, useReveal } from "@/components/site";
import { FEATURED_CAR_SLUGS } from "@/lib/booking";

export type ServiceContent = {
  heading: string;
  intro: string;
  points: string[];
  faqs: { q: string; a: string }[];
};

export function ServicePage({ content }: { content: ServiceContent }) {
  useReveal();
  const featured = FEATURED_CAR_SLUGS.map((slug) => cars.find((c) => c.slug === slug)!);

  return (
    <article className="mx-auto max-w-7xl px-6 pb-24 pt-36">
      <h1 className="max-w-3xl text-4xl md:text-6xl">{content.heading}</h1>
      <p className="mt-5 max-w-2xl text-muted-foreground">{content.intro}</p>
      <ul className="mt-6 max-w-2xl list-disc space-y-2 pl-5">
        {content.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/book" className="rounded-full bg-[#185b78] px-6 py-3 text-sm font-bold text-white">
          Book online
        </Link>
        <a
          href={wa()}
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-[#1f8a5b] px-6 py-3 text-sm font-bold text-white"
        >
          WhatsApp us
        </a>
      </div>

      <h2 className="mt-14 text-3xl">Choose your car</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {featured.map((car) => (
          <CarCard key={car.slug} car={car} />
        ))}
      </div>

      <h2 className="mt-14 text-3xl">Common questions</h2>
      <dl className="mt-6 max-w-2xl space-y-5">
        {content.faqs.map((faq) => (
          <div key={faq.q}>
            <dt className="font-bold">{faq.q}</dt>
            <dd className="mt-1 text-muted-foreground">{faq.a}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
