import { Metadata } from "next";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import PackageDetailClient from "./PackageDetailClient";
import { PackageStructuredData, BreadcrumbStructuredData } from "@/components/structured-data";
import { StructuredData } from "@/components/structured-data";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

/**
 * Generate metadata for SEO
 */
export async function generateMetadata(context: RouteContext): Promise<Metadata> {
  const { slug } = await context.params;

  const pkg = await db.package.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!pkg) {
    return {
      title: "Paket Tidak Ditemukan",
    };
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";
  const description = pkg.description.slice(0, 140);
  const priceDisplay = pkg.priceDisplay || `Rp ${pkg.price.toLocaleString("id-ID")}`;

  return {
    title: `${pkg.title} - ${pkg.duration}`,
    description: `${description} Estimasi biaya: ${priceDisplay}.`,
    alternates: {
      canonical: `${baseUrl}/packages/${slug}`,
    },
    openGraph: {
      type: "article",
      title: `${pkg.title} - ${pkg.duration}`,
      description: `${description} Estimasi biaya: ${priceDisplay}.`,
      url: `${baseUrl}/packages/${slug}`,
      images: [
        {
          url: pkg.imageUrl,
          width: 1200,
          height: 630,
          alt: pkg.title,
        },
      ],
      siteName: "Visit Banyuwangi",
      tags: pkg.category?.name ? [pkg.category.name, "Paket Wisata", "Banyuwangi"] : ["Paket Wisata", "Banyuwangi"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${pkg.title} - ${pkg.duration}`,
      description: `${description} Estimasi biaya: ${priceDisplay}.`,
      images: [pkg.imageUrl],
    },
  };
}

/**
 * Fetch package data server-side
 */
async function getPackage(slug: string) {
  const pkg = await db.package.findUnique({
    where: { slug },
    include: {
      category: true,
    },
  });

  if (!pkg) return null;

  // Fetch recommendations
  const recommendations = await db.recommendation.findMany({
    where: {
      sourceType: "Package",
      sourceId: pkg.id,
    },
    orderBy: {
      position: "asc",
    },
  });

  return {
    ...pkg,
    recommendations,
  };
}

/**
 * Package page component (Server Component)
 */
export default async function PackagePage(context: RouteContext) {
  const { slug } = await context.params;
  const pkg = await getPackage(slug);

  if (!pkg) {
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";
  const packageUrl = `${baseUrl}/packages/${slug}`;
  const travelAgency = {
    "@type": "TravelAgency",
    name: "Visit Banyuwangi",
    url: baseUrl,
    telephone: "+6282247266367",
    email: "visitbanyuwangi727@gmail.com",
  };
  const touristTripJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: pkg.title,
    description: pkg.description,
    image: pkg.imageUrl,
    url: packageUrl,
    itinerary: pkg.content,
    touristType: pkg.category?.name || "Paket Wisata Banyuwangi",
    provider: travelAgency,
    offers: {
      "@type": "Offer",
      price: pkg.price,
      priceCurrency: "IDR",
      availability: "https://schema.org/InStock",
      seller: travelAgency,
    },
  };
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: pkg.title,
    description: pkg.description,
    image: pkg.imageUrl,
    url: packageUrl,
    brand: {
      "@type": "Brand",
      name: "Visit Banyuwangi",
    },
    category: pkg.category?.name || "Paket Wisata Banyuwangi",
    offers: {
      "@type": "Offer",
      price: pkg.price,
      priceCurrency: "IDR",
      availability: "https://schema.org/InStock",
      seller: travelAgency,
    },
  };

  return (
    <>
      {/* Server-side Structured Data for SEO */}
      <StructuredData data={[touristTripJsonLd, productJsonLd]} />
      <PackageStructuredData
        name={pkg.title}
        description={pkg.description}
        image={pkg.imageUrl}
        url={packageUrl}
        price={pkg.price}
        category={pkg.category?.name}
      />
      <BreadcrumbStructuredData
        items={[
          { name: "Home", url: `${baseUrl}/` },
          { name: "Paket Wisata", url: `${baseUrl}/packages` },
          { name: pkg.title, url: `${baseUrl}/packages/${slug}` },
        ]}
      />
      <PackageDetailClient pkg={pkg} />
    </>
  );
}
