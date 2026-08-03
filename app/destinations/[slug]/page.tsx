import { Metadata } from "next";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import DestinationDetailClient from "./DestinationDetailClient";
import { DestinationStructuredData, BreadcrumbStructuredData } from "@/components/structured-data";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

/**
 * Generate metadata for SEO
 */
export async function generateMetadata(context: RouteContext): Promise<Metadata> {
  const { slug } = await context.params;

  const destination = await db.destination.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!destination) {
    return {
      title: "Destinasi Tidak Ditemukan",
    };
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";
  const description = destination.description.slice(0, 160);

  return {
    title: destination.title,
    description,
    alternates: {
      canonical: `${baseUrl}/destinations/${slug}`,
    },
    openGraph: {
      type: "article",
      title: destination.title,
      description,
      url: `${baseUrl}/destinations/${slug}`,
      images: [
        {
          url: destination.imageUrl,
          width: 1200,
          height: 630,
          alt: destination.title,
        },
      ],
      siteName: "Visit Banyuwangi",
      tags: destination.category?.name ? [destination.category.name, "Wisata", "Banyuwangi"] : ["Wisata", "Banyuwangi"],
    },
    twitter: {
      card: "summary_large_image",
      title: destination.title,
      description,
      images: [destination.imageUrl],
    },
  };
}

/**
 * Fetch destination data server-side
 */
async function getDestination(slug: string) {
  const destination = await db.destination.findUnique({
    where: { slug },
    include: {
      category: true,
    },
  });

  if (!destination) return null;

  // Fetch recommendations
  const recommendations = await db.recommendation.findMany({
    where: {
      sourceType: "Destination",
      sourceId: destination.id,
    },
    orderBy: {
      position: "asc",
    },
  });

  return {
    ...destination,
    recommendations,
  };
}

/**
 * Destination page component (Server Component)
 */
export default async function DestinationPage(context: RouteContext) {
  const { slug } = await context.params;
  const destination = await getDestination(slug);

  if (!destination) {
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";

  return (
    <>
      {/* Server-side Structured Data for SEO */}
      <DestinationStructuredData
        name={destination.title}
        description={destination.description}
        image={destination.imageUrl}
        url={`${baseUrl}/destinations/${slug}`}
        location={destination.location}
        category={destination.category?.name}
      />
      <BreadcrumbStructuredData
        items={[
          { name: "Home", url: `${baseUrl}/` },
          { name: "Destinasi", url: `${baseUrl}/destinations` },
          { name: destination.title, url: `${baseUrl}/destinations/${slug}` },
        ]}
      />
      <DestinationDetailClient destination={destination} />
    </>
  );
}
