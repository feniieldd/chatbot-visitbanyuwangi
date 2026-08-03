import { Metadata } from "next";
import type { Article, Destination, Package } from "@prisma/client";

// Site configuration
export const siteConfig = {
  name: "Visit Banyuwangi",
  title: "Paket Wisata Banyuwangi - Terpercaya | Visit Banyuwangi",
  description: "Paket wisata Banyuwangi terbaik dengan harga terjangkau. Destinasi lengkap Kawah Ijen, Baluran, Pulau Tabuhan. Open trip & private tour available.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com",
  ogImage: "/favicon/android-chrome-512x512.png",
  foundedYear: 2017,
  links: {
    twitter: "https://twitter.com/visitbanyuwangi",
    instagram: "https://instagram.com/visitbanyuwangi",
    facebook: "https://facebook.com/visitbanyuwangi",
    tiktok: "https://tiktok.com/@visitbanyuwangi",
  },
  contact: {
    phone: "+6282247266367",
    email: "visitbanyuwangi727@gmail.com",
    address: "Jalan Padjajaran Gang 2 No 41 RT 02 RW 04 Tamanbaru, Banyuwangi",
  },
  locale: "id_ID",
  type: "website",
} as const;

export interface SEOProps {
  title?: string;
  description?: string;
  image?: string | null;
  url?: string;
  type?: "website" | "article";
  publishedTime?: string | Date;
  modifiedTime?: string | Date;
  authors?: string[];
  section?: string;
  tags?: string[];
}

/**
 * Strips HTML tags and returns plain text
 */
export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").trim();
}

/**
 * Truncates text to a specified length
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}

/**
 * Generates metadata for SEO
 */
export function generateMetadata({
  title,
  description,
  image,
  url,
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
  section,
  tags,
}: SEOProps): Metadata {
  const pageTitle = title ? `${title} - ${siteConfig.name}` : siteConfig.title;
  const pageDescription = description || siteConfig.description;
  const pageUrl = url ? new URL(url, siteConfig.url).toString() : siteConfig.url;
  const pageImage = image ? new URL(image, siteConfig.url).toString() : new URL(siteConfig.ogImage, siteConfig.url).toString();

  const metadata: Metadata = {
    title: pageTitle,
    description: pageDescription,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      type,
      title: pageTitle,
      description: pageDescription,
      url: pageUrl,
      images: [
        {
          url: pageImage,
          width: 512,
          height: 512,
          alt: pageTitle,
        },
      ],
      siteName: siteConfig.name,
      publishedTime: publishedTime ? new Date(publishedTime).toISOString() : undefined,
      modifiedTime: modifiedTime ? new Date(modifiedTime).toISOString() : undefined,
      authors: authors?.join(","),
      section,
      tags,
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: [pageImage],
    },
  };

  return metadata;
}

/**
 * Generates article metadata
 */
export function generateArticleMetadata(article: Article & { category?: { name: string } | null }): Metadata {
  const description = article.description
    ? truncateText(stripHtml(article.description), 160)
    : truncateText(stripHtml(article.content || ""), 160);

  return generateMetadata({
    title: article.title,
    description,
    image: article.coverImage,
    url: `/articles/${article.slug}`,
    type: "article",
    publishedTime: article.publishedAt || article.createdAt,
    modifiedTime: article.updatedAt,
    authors: [article.author],
    section: article.category?.name || undefined,
    tags: article.category?.name ? [article.category.name] : undefined,
  });
}

/**
 * Generates destination metadata
 */
export function generateDestinationMetadata(destination: Destination & { category?: { name: string } | null }): Metadata {
  const description = truncateText(stripHtml(destination.description), 160);

  return generateMetadata({
    title: destination.title,
    description,
    image: destination.imageUrl,
    url: `/destinations/${destination.slug}`,
    type: "article",
    tags: destination.category?.name ? [destination.category.name, "Wisata", "Banyuwangi"] : ["Wisata", "Banyuwangi"],
  });
}

/**
 * Generates package metadata
 */
export function generatePackageMetadata(pkg: Package & { category?: { name: string } | null }): Metadata {
  const description = truncateText(stripHtml(pkg.description), 160);
  const priceDisplay = pkg.priceDisplay || `Rp ${pkg.price.toLocaleString("id-ID")}`;

  return generateMetadata({
    title: `${pkg.title} - ${pkg.duration}`,
    description: `${description} Estimasi biaya: ${priceDisplay}.`,
    image: pkg.imageUrl,
    url: `/packages/${pkg.slug}`,
    type: "article",
    tags: pkg.category?.name ? [pkg.category.name, "Paket Wisata", "Banyuwangi"] : ["Paket Wisata", "Banyuwangi"],
  });
}

/**
 * Generates JSON-LD structured data for Article
 */
export function generateArticleJsonLd(article: Article & { category?: { name: string } | null }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description || truncateText(stripHtml(article.content || ""), 200),
    image: article.coverImage ? new URL(article.coverImage, siteConfig.url).toString() : new URL(siteConfig.ogImage, siteConfig.url).toString(),
    datePublished: article.publishedAt || article.createdAt,
    dateModified: article.updatedAt,
    author: {
      "@type": "Person",
      name: article.author,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: new URL("/favicon/favicon.ico", siteConfig.url).toString(),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": new URL(`/articles/${article.slug}`, siteConfig.url).toString(),
    },
    articleSection: article.category?.name || "Artikel",
  };
}

/**
 * Generates JSON-LD structured data for Tourist Destination (Place)
 */
export function generateDestinationJsonLd(destination: Destination & { category?: { name: string } | null }) {
  return {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: destination.title,
    description: destination.description,
    image: new URL(destination.imageUrl, siteConfig.url).toString(),
    url: new URL(`/destinations/${destination.slug}`, siteConfig.url).toString(),
    address: {
      "@type": "PostalAddress",
      addressLocality: destination.location,
      addressRegion: "Jawa Timur",
      addressCountry: "ID",
    },
    touristType: destination.category?.name ? ["Public", destination.category?.name] : ["Public"],
  };
}

/**
 * Generates JSON-LD structured data for Offer (Package)
 */
export function generatePackageJsonLd(pkg: Package & { category?: { name: string } | null }) {
  const priceDisplay = pkg.priceDisplay || `Rp ${pkg.price.toLocaleString("id-ID")}`;

  return {
    "@context": "https://schema.org",
    "@type": "Offer",
    name: pkg.title,
    description: pkg.description,
    image: new URL(pkg.imageUrl, siteConfig.url).toString(),
    url: new URL(`/packages/${pkg.slug}`, siteConfig.url).toString(),
    price: pkg.price.toString(),
    priceCurrency: "IDR",
    category: pkg.category?.name || "Paket Wisata",
    seller: {
      "@type": "Organization",
      name: siteConfig.name,
    },
    availability: "https://schema.org/InStock",
  };
}

/**
 * Generates JSON-LD structured data for Event
 */
export function generateEventJsonLd(event: {
  slug: string;
  title: string;
  description: string;
  date: string;
  location: string;
  image: { src: string };
}) {
  const eventDate = new Date(event.date);
  const isValidDate = !isNaN(eventDate.getTime());

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.description,
    image: new URL(event.image.src, siteConfig.url).toString(),
    url: new URL(`/events/${event.slug}`, siteConfig.url).toString(),
    startDate: isValidDate ? eventDate.toISOString() : undefined,
    location: {
      "@type": "Place",
      name: event.location,
      address: {
        "@type": "PostalAddress",
        addressLocality: event.location,
        addressRegion: "Jawa Timur",
        addressCountry: "ID",
      },
    },
    organizer: {
      "@type": "Organization",
      name: siteConfig.name,
    },
  };
}

/**
 * Generates JSON-LD structured data for BreadcrumbList
 */
export function generateBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: new URL(item.url, siteConfig.url).toString(),
    })),
  };
}

/**
 * Generates JSON-LD structured data for Organization
 */
export function generateOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    logo: new URL("/favicon/favicon.ico", siteConfig.url).toString(),
    description: siteConfig.description,
    sameAs: Object.values(siteConfig.links),
    address: {
      "@type": "PostalAddress",
      addressRegion: "Jawa Timur",
      addressCountry: "ID",
    },
  };
}

/**
 * Generates JSON-LD structured data for WebSite
 */
export function generateWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    potentialAction: {
      "@type": "SearchAction",
      target: new URL("/search?q={search_term_string}", siteConfig.url).toString(),
      "query-input": "required name=search_term_string",
    },
  };
}
