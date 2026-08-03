import type { Metadata } from "next";
import { StructuredData } from "@/components/structured-data";
import { db } from "@/lib/db";
import PackagesPageContent from "./packages-page-content";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";

function truncateText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3)}...`;
}

async function getPackageCategory(categorySlug?: string) {
  if (!categorySlug) return null;
  return db.packageCategory.findUnique({
    where: { slug: categorySlug },
  });
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}): Promise<Metadata> {
  const { category } = await searchParams;
  const selectedCategory = await getPackageCategory(category);
  const title = selectedCategory
    ? `${selectedCategory.name} Banyuwangi - Paket Wisata Visit Banyuwangi`
    : "Paket Wisata Banyuwangi Murah - Open Trip & Private Tour";
  const description = selectedCategory?.description
    ? truncateText(selectedCategory.description, 155)
    : "Pilih paket wisata Banyuwangi untuk open trip dan private tour ke Kawah Ijen, Baluran, Pulau Tabuhan, De Djawatan, Green Island, dan destinasi unggulan lainnya.";
  const url = category ? `/packages?category=${category}` : "/packages";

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

async function getPackageListJsonLd(categorySlug?: string) {
  const selectedCategory = await getPackageCategory(categorySlug);
  const packages = await db.package.findMany({
    where: {
      published: true,
      ...(selectedCategory ? { categoryId: selectedCategory.id } : {}),
    },
    include: { category: true },
    orderBy: selectedCategory
      ? [{ sortOrder: "asc" }, { createdAt: "desc" }]
      : [{ createdAt: "desc" }],
  });

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: selectedCategory
      ? `${selectedCategory.name} Banyuwangi`
      : "Paket Wisata Banyuwangi",
    description: selectedCategory?.description || "Daftar paket wisata Banyuwangi dari Visit Banyuwangi.",
    itemListElement: packages.map((pkg, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${baseUrl}/packages/${pkg.slug}`,
      item: {
        "@type": "TouristTrip",
        name: pkg.title,
        description: pkg.description,
        image: pkg.imageUrl,
        url: `${baseUrl}/packages/${pkg.slug}`,
        touristType: pkg.category.name,
        offers: {
          "@type": "Offer",
          price: pkg.price,
          priceCurrency: "IDR",
          availability: "https://schema.org/InStock",
          seller: {
            "@type": "TravelAgency",
            name: "Visit Banyuwangi",
            url: baseUrl,
          },
        },
      },
    })),
  };
}

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const itemListJsonLd = await getPackageListJsonLd(category);

  return (
    <>
      <StructuredData data={itemListJsonLd} />
      <PackagesPageContent searchParams={Promise.resolve({ category })} />
    </>
  );
}
