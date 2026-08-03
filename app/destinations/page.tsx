import type { Metadata } from "next";
import { StructuredData } from "@/components/structured-data";
import { db } from "@/lib/db";
import DestinationsPageContent from "./destinations-page-content";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";

function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3)}...`;
}

async function getDestinationCategory(categorySlug?: string) {
  if (!categorySlug) return null;
  return db.destinationCategory.findUnique({
    where: { slug: categorySlug },
  });
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}): Promise<Metadata> {
  const { category } = await searchParams;
  const selectedCategory = await getDestinationCategory(category);
  const title = selectedCategory
    ? `Wisata ${selectedCategory.name} Banyuwangi - Destinasi Visit Banyuwangi`
    : "Destinasi Wisata Banyuwangi Terbaik - Kawah Ijen, Baluran & Pantai";
  const description = selectedCategory?.description
    ? truncateText(selectedCategory.description, 155)
    : "Jelajahi destinasi wisata Banyuwangi terbaik seperti Kawah Ijen, Baluran, Pulau Merah, Pantai Boom, Pantai Plengkung, De Djawatan, dan tempat populer lainnya.";
  const url = category ? `/destinations?category=${category}` : "/destinations";

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      siteName: "Visit Banyuwangi",
      images: ["/favicon.png"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/favicon.png"],
    },
  };
}

async function getDestinationListJsonLd(categorySlug?: string) {
  const selectedCategory = await getDestinationCategory(categorySlug);
  const destinations = await db.destination.findMany({
    where: {
      published: true,
      ...(selectedCategory ? { categoryId: selectedCategory.id } : {}),
    },
    include: { category: true },
    orderBy: { updatedAt: "desc" },
  });

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: selectedCategory
      ? `Wisata ${selectedCategory.name} Banyuwangi`
      : "Destinasi Wisata Banyuwangi",
    description: selectedCategory?.description || "Daftar destinasi wisata Banyuwangi dari Visit Banyuwangi.",
    itemListElement: destinations.map((destination, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${baseUrl}/destinations/${destination.slug}`,
      item: {
        "@type": "TouristDestination",
        name: destination.title,
        description: destination.description,
        image: destination.imageUrl,
        url: `${baseUrl}/destinations/${destination.slug}`,
        touristType: destination.category.name,
        address: {
          "@type": "PostalAddress",
          addressLocality: destination.location,
          addressRegion: "Jawa Timur",
          addressCountry: "ID",
        },
      },
    })),
  };
}

export default async function DestinationsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const itemListJsonLd = await getDestinationListJsonLd(category);

  return (
    <>
      <StructuredData data={itemListJsonLd} />
      <DestinationsPageContent />
    </>
  );
}
