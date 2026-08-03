interface StructuredDataProps {
  data: Record<string, unknown> | Record<string, unknown>[];
}

/**
 * Server-side JSON-LD script component
 * This renders structured data immediately for SEO without JavaScript
 */
export function StructuredData({ data }: StructuredDataProps) {
  return (
    <script
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

/**
 * Article structured data component
 */
export function ArticleStructuredData(props: {
  headline: string;
  description: string;
  image: string;
  datePublished: string | Date;
  dateModified: string | Date;
  author: string;
  url: string;
  articleSection?: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: props.headline,
    description: props.description,
    image: props.image,
    datePublished: props.datePublished,
    dateModified: props.dateModified,
    author: {
      "@type": "Person",
      name: props.author,
    },
    publisher: {
      "@type": "Organization",
      name: "Visit Banyuwangi",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": props.url,
    },
    ...(props.articleSection && { articleSection: props.articleSection }),
  };

  return <StructuredData data={data} />;
}

/**
 * TouristDestination structured data component
 */
export function DestinationStructuredData(props: {
  name: string;
  description: string;
  image: string;
  url: string;
  location: string;
  category?: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: props.name,
    description: props.description,
    image: props.image,
    url: props.url,
    address: {
      "@type": "PostalAddress",
      addressLocality: props.location,
      addressRegion: "Jawa Timur",
      addressCountry: "ID",
    },
    ...(props.category && { touristType: [props.category] }),
  };

  return <StructuredData data={data} />;
}

/**
 * Offer (Package) structured data component
 */
export function PackageStructuredData(props: {
  name: string;
  description: string;
  image: string;
  url: string;
  price: number;
  category?: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Offer",
    name: props.name,
    description: props.description,
    image: props.image,
    url: props.url,
    price: props.price.toString(),
    priceCurrency: "IDR",
    ...(props.category && { category: props.category }),
    seller: {
      "@type": "Organization",
      name: "Visit Banyuwangi",
    },
    availability: "https://schema.org/InStock",
  };

  return <StructuredData data={data} />;
}

/**
 * Event structured data component
 */
export function EventStructuredData(props: {
  name: string;
  description: string;
  image: string;
  url: string;
  startDate: string;
  location: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: props.name,
    description: props.description,
    image: props.image,
    url: props.url,
    startDate: props.startDate,
    location: {
      "@type": "Place",
      name: props.location,
      address: {
        "@type": "PostalAddress",
        addressLocality: props.location,
        addressRegion: "Jawa Timur",
        addressCountry: "ID",
      },
    },
    organizer: {
      "@type": "Organization",
      name: "Visit Banyuwangi",
    },
  };

  return <StructuredData data={data} />;
}

/**
 * BreadcrumbList structured data component
 */
export function BreadcrumbStructuredData(props: {
  items: Array<{ name: string; url: string }>;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: props.items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return <StructuredData data={data} />;
}

/**
 * Organization structured data component (server-side)
 */
export function OrganizationStructuredData() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";

  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Visit Banyuwangi",
    url: baseUrl,
    logo: `${baseUrl}/favicon.png`,
    description: "Paket wisata Banyuwangi terbaik dengan harga terjangkau.",
    sameAs: [
      "https://instagram.com/visitbanyuwangi",
      "https://tiktok.com/@visitbanyuwangi",
      "https://facebook.com/visitbanyuwangi",
    ],
  };

  return <StructuredData data={data} />;
}

/**
 * WebSite structured data component (server-side)
 */
export function WebSiteStructuredData() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";

  const data = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Visit Banyuwangi",
    alternateName: "visitbanyuwangi.com",
    url: baseUrl,
    description: "Paket wisata Banyuwangi terbaik dengan harga terjangkau.",
    publisher: {
      "@type": "Organization",
      name: "Visit Banyuwangi",
      url: baseUrl,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${baseUrl}/packages?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return <StructuredData data={data} />;
}

/**
 * Server-side JSON-LD script for WebSite schema
 * This should be used in layout.tsx for immediate SEO rendering
 */
export function WebSiteJsonLd() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";

  const data = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Visit Banyuwangi",
    alternateName: "visitbanyuwangi.com",
    url: baseUrl,
    description: "Paket wisata Banyuwangi terbaik dengan harga terjangkau.",
    publisher: {
      "@type": "Organization",
      name: "Visit Banyuwangi",
      url: baseUrl,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${baseUrl}/packages?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <script
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

/**
 * WebPage structured data component
 */
export function WebPageStructuredData(props: {
  name: string;
  description: string;
  url: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: props.name,
    description: props.description,
    url: props.url,
    inLanguage: "id-ID",
    isPartOf: {
      "@type": "WebSite",
      url: process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com",
    },
  };

  return <StructuredData data={data} />;
}

/**
 * FAQPage structured data component
 */
export function FAQStructuredData(props: {
  faqs: Array<{ question: string; answer: string }>;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: props.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return <StructuredData data={data} />;
}

/**
 * LocalBusiness structured data component (server-side)
 */
export function LocalBusinessStructuredData() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";

  const data = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: "Visit Banyuwangi",
    image: `${baseUrl}/favicon.png`,
    logo: `${baseUrl}/favicon.png`,
    url: baseUrl,
    telephone: "+6282247266367",
    email: "visitbanyuwangi727@gmail.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Jalan Padjajaran Gang 2 No 41 RT 02 RW 04 Tamanbaru",
      addressLocality: "Banyuwangi",
      addressRegion: "Jawa Timur",
      addressCountry: "ID",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "-8.2186",
      longitude: "114.3672",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "08:00",
      closes: "17:00",
    },
    priceRange: "$$",
    sameAs: [
      "https://instagram.com/visitbanyuwangi",
      "https://tiktok.com/@visitbanyuwangi",
      "https://facebook.com/visitbanyuwangi",
    ],
  };

  return <StructuredData data={data} />;
}

/**
 * AggregateRating structured data component
 */
export function AggregateRatingStructuredData(props: {
  ratingValue: number;
  reviewCount: number;
}) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";

  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Visit Banyuwangi",
    url: baseUrl,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: props.ratingValue.toString(),
      reviewCount: props.reviewCount.toString(),
      bestRating: "5",
      worstRating: "1",
    },
  };

  return <StructuredData data={data} />;
}
