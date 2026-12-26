export const SITE_URL = "https://www.limoviatourism.com";
export const SITE_NAME = "LIMOVIA TOURISM";
export const DEFAULT_DESCRIPTION =
  "Luxury chauffeur service, airport transfers, private tours and premium travel experiences in Dubai and Abu Dhabi.";
export const DEFAULT_IMAGE = "/og-image.png";

export function getCanonicalUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function getImageUrl(path = DEFAULT_IMAGE) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "TaxiService",
    name: SITE_NAME,
    url: SITE_URL,
    logo: getImageUrl("/limovia-logo-transparent.png"),
    image: getImageUrl(DEFAULT_IMAGE),
    telephone: "+971545243668",
    priceRange: "$$$",
    openingHours: "Mo-Su 00:00-23:59",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dubai",
      addressCountry: "AE",
    },
    areaServed: [
      "Dubai",
      "Abu Dhabi",
      "Sharjah",
      "Ajman",
      "Ras Al Khaimah",
      "Fujairah",
      "Al Ain",
      "United Arab Emirates",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+971545243668",
      contactType: "customer service",
      areaServed: "AE",
      availableLanguage: ["English", "Arabic"],
    },
    sameAs: [
      "https://www.instagram.com/limovia_tourism/",
      "https://www.facebook.com/profile.php?id=61594229963160",
      "https://g.page/r/CdXNpDu0w1r3EAI/review",
      "https://www.trustpilot.com/evaluate/limoviatourism.com",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Luxury Chauffeur & Transfer Services",
      itemListElement: [
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Hourly Chauffeur Hire Dubai (Min. 2 Hours, Half Day, Full Day)" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "City-to-City Transfers Across UAE" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "24/7 Dubai (DXB) & Abu Dhabi (AUH) Airport Transfers" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "VIP Executive & Luxury Group Van Transfers" } },
      ],
    },
    potentialAction: {
      "@type": "ReserveAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/book`,
        inLanguage: "en-AE",
        actionPlatform: [
          "http://schema.org/DesktopWebPlatform",
          "http://schema.org/MobileWebPlatform",
        ],
      },
      result: {
        "@type": "Reservation",
        name: "Chauffeur Booking",
      },
    },
  };
}

export function getCarSchema(car: {
  brand: string;
  name: string;
  slug: string;
  category: string;
  seats: number;
}) {
  const name = `${car.brand} ${car.name}`;
  const url = getCanonicalUrl(`/fleet/${car.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: `${name} chauffeur service Dubai`,
        serviceType: `${car.category} chauffeur service`,
        provider: { "@type": "TaxiService", name: SITE_NAME, telephone: "+971545243668", url: SITE_URL },
        areaServed: ["Dubai", "Abu Dhabi"],
        url,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Fleet", item: `${SITE_URL}/fleet` },
          { "@type": "ListItem", position: 3, name, item: url },
        ],
      },
    ],
  };
}

export function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "en-AE",
  };
}

export function getHomeFaqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Do you offer 24/7 airport transfers in Dubai (DXB) and Abu Dhabi (AUH)?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. LIMOVIA TOURISM operates 24/7 private airport transfers with flight tracking, meet & greet at arrivals, and 10 minutes of complimentary waiting time.",
        },
      },
      {
        "@type": "Question",
        name: "Which luxury vehicles are available with a chauffeur in Dubai?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Our chauffeur fleet includes Mercedes-Benz V-Class, Mercedes S-Class, Cadillac Escalade, GMC Yukon XL, BMW 7 Series, Rolls-Royce, and group coaches.",
        },
      },
      {
        "@type": "Question",
        name: "Can I book a private chauffeur from Dubai to Abu Dhabi?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. We provide direct door-to-door Dubai to Abu Dhabi private chauffeur transfers for business trips, airport runs, and full-day tours.",
        },
      },
      {
        "@type": "Question",
        name: "Do you offer hourly chauffeur hire and city-to-city transfers in Dubai?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Book hourly chauffeur service starting from 2 hours, half day, or full day, or request a city-to-city transfer anywhere in the UAE with transparent pricing.",
        },
      },
    ],
  };
}

export function buildPageMeta({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  image = DEFAULT_IMAGE,
  noIndex = false,
  keywords,
  extraSchemas,
}: {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
  keywords?: string[];
  extraSchemas?: Array<Record<string, unknown>>;
}) {
  const canonical = getCanonicalUrl(path);
  const resolvedTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const ogImage = getImageUrl(image);

  const hreflangLink = { rel: "alternate", href: canonical, hreflang: "en-AE" };

  return {
    meta: [
      { title: resolvedTitle },
      { name: "description", content: description },
      {
        name: "robots",
        content: noIndex
          ? "noindex, nofollow"
          : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { name: "googlebot", content: noIndex ? "noindex, nofollow" : "index, follow" },
      { name: "author", content: SITE_NAME },
      { name: "geo.region", content: "AE-DU" },
      { name: "geo.placename", content: "Dubai" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_AE" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:title", content: resolvedTitle },
      { property: "og:description", content: description },
      { property: "og:url", content: canonical },
      { property: "og:image", content: ogImage },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: resolvedTitle },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: ogImage },
      ...(keywords?.length ? [{ name: "keywords", content: keywords.join(", ") }] : []),
    ],
    links: [
      { rel: "canonical", href: canonical },
      hreflangLink,
      { rel: "icon", href: "/limovia-logo-transparent.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/limovia-logo-transparent.png" },
    ],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(getOrganizationSchema()) },
      { type: "application/ld+json", children: JSON.stringify(getWebSiteSchema()) },
      ...(extraSchemas ?? []).map((schema) => ({
        type: "application/ld+json",
        children: JSON.stringify(schema),
      })),
    ],
  };
}
