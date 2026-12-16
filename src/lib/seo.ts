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
    telephone: "+971545243668",
    openingHours: "Mo-Su 00:00-23:59",
    areaServed: ["Dubai", "Abu Dhabi"],
    sameAs: [
      "https://www.instagram.com/limovia_tourism/",
      "https://www.facebook.com/profile.php?id=61594229963160",
    ],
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

export function buildPageMeta({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  image = DEFAULT_IMAGE,
  noIndex = false,
  keywords,
}: {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
  keywords?: string[];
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
      ...(keywords?.length ? [{ name: "keywords", content: keywords.join(", ") }] : []),
    ],
    links: [
      { rel: "canonical", href: canonical },
      hreflangLink,
      { rel: "icon", href: "/limovia-logo-transparent.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/limovia-logo-transparent.png" },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(getOrganizationSchema()) }],
  };
}
