export const SITE_URL = "https://www.limoviatourism.com";
export const SITE_NAME = "LIMOVIA TOURISM";
export const DEFAULT_DESCRIPTION =
  "Luxury chauffeur service, airport transfers, private tours and premium travel experiences in Dubai and Abu Dhabi.";
export const DEFAULT_IMAGE = "/og-image.svg";
export const DEFAULT_KEYWORDS = [
  "Dubai chauffeur service",
  "Abu Dhabi chauffeur",
  "airport transfer Dubai",
  "private car rental Dubai",
  "luxury chauffeur UAE",
  "VIP airport transfer",
  "Dubai city tour",
  "Abu Dhabi tour",
  "LIMOVIA TOURISM",
];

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
    "@type": "TravelAgency",
    name: SITE_NAME,
    url: SITE_URL,
    telephone: "+971545243668",
    priceRange: "$$$",
    email: "hello@limovia-tours.com",
    image: getImageUrl(DEFAULT_IMAGE),
    logo: getImageUrl("/favicon.svg"),
    areaServed: ["Dubai", "Abu Dhabi", "United Arab Emirates"],
    sameAs: [
      "https://www.facebook.com/profile.php?id=61594229963160",
      "https://www.instagram.com/limovia_tourism/",
      "https://www.tiktok.com/@fddubaitraveltourism",
    ],
    address: {
      "@type": "PostalAddress",
      addressCountry: "AE",
      addressLocality: "Dubai",
      addressRegion: "Dubai",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+971545243668",
        contactType: "customer service",
        areaServed: "AE",
        availableLanguage: ["English", "Arabic"],
      },
    ],
    description:
      "Luxury chauffeur service, airport transfers, private tours and premium travel experiences in Dubai and Abu Dhabi.",
  };
}

export function getCarSchema(car: {
  brand: string;
  name: string;
  slug: string;
  category: string;
  seats: number;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Vehicle",
    name: `${car.brand} ${car.name}`,
    brand: { "@type": "Brand", name: car.brand },
    model: car.name,
    vehicleType: car.category,
    seatingCapacity: car.seats,
    url: getCanonicalUrl(`/fleet/${car.slug}`),
  };
}

export function buildPageMeta({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  image = DEFAULT_IMAGE,
  keywords = DEFAULT_KEYWORDS,
  noIndex = false,
}: {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  keywords?: string[];
  noIndex?: boolean;
}) {
  const canonical = getCanonicalUrl(path);
  const resolvedTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const ogImage = getImageUrl(image);

  const hreflangLinks = [
    { rel: "alternate", href: canonical, hreflang: "x-default" },
    { rel: "alternate", href: canonical, hreflang: "en-AE" },
    { rel: "alternate", href: canonical, hreflang: "en" },
  ];

  return {
    meta: [
      { title: resolvedTitle },
      { name: "description", content: description },
      { name: "robots", content: noIndex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
      { name: "googlebot", content: noIndex ? "noindex, nofollow" : "index, follow" },
      { name: "keywords", content: keywords.join(", ") },
      { name: "author", content: SITE_NAME },
      { name: "theme-color", content: "#0b1220" },
      { property: "og:title", content: resolvedTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonical },
      { property: "og:image", content: ogImage },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "en_AE" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: resolvedTitle },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: ogImage },
    ],
    links: [
      { rel: "canonical", href: canonical },
      ...hreflangLinks,
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/favicon.svg" },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(getOrganizationSchema()) }],
  };
}
