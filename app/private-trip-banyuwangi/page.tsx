import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/app/_components/Header";
import Footer from "@/app/_components/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StructuredData } from "@/components/structured-data";
import { db } from "@/lib/db";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";

export const metadata: Metadata = {
  title: "Private Trip Banyuwangi - Tour Keluarga, Couple & Rombongan",
  description:
    "Private trip Banyuwangi dengan itinerary fleksibel untuk keluarga, couple, rombongan, dan corporate trip ke Kawah Ijen, Baluran, Pulau Merah, Menjangan, dan Tabuhan.",
  alternates: {
    canonical: "/private-trip-banyuwangi",
  },
  openGraph: {
    type: "website",
    title: "Private Trip Banyuwangi",
    description:
      "Private tour Banyuwangi dengan rute fleksibel, jadwal menyesuaikan peserta, dan konsultasi itinerary bersama tim lokal.",
    url: "/private-trip-banyuwangi",
    siteName: "Visit Banyuwangi",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Private Trip Banyuwangi",
    description: "Private tour Banyuwangi untuk keluarga, couple, rombongan, dan corporate trip.",
    images: ["/favicon.png"],
  },
};

export default async function PrivateTripBanyuwangiPage() {
  const packages = await db.package.findMany({
    where: {
      published: true,
      OR: [
        { slug: { contains: "private" } },
        { title: { contains: "private", mode: "insensitive" } },
        { category: { slug: { contains: "private" } } },
      ],
    },
    include: { category: true },
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
  });

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Private Trip Banyuwangi",
    description: "Daftar pilihan private trip Banyuwangi bersama Visit Banyuwangi.",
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
        offers: {
          "@type": "Offer",
          price: pkg.price,
          priceCurrency: "IDR",
          availability: "https://schema.org/InStock",
        },
      },
    })),
  };

  return (
    <>
      <StructuredData data={itemListJsonLd} />
      <Header />
      <main className="min-h-screen bg-background">
        <section className="bg-muted/30 pt-32 pb-14 md:pt-40 md:pb-20">
          <div className="section-container">
            <div className="max-w-4xl">
              <p className="mb-3 text-sm font-medium uppercase tracking-widest text-accent">
                Private Trip Banyuwangi
              </p>
              <h1 className="mb-5 text-4xl font-bold text-foreground md:text-5xl lg:text-6xl">
                Private Trip Banyuwangi untuk Keluarga, Couple, Rombongan & Corporate
              </h1>
              <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground md:text-xl">
                Nikmati private tour Banyuwangi dengan jadwal, ritme, dan destinasi yang
                bisa disesuaikan. Cocok untuk keluarga, honeymoon, gathering, outing kantor,
                dan perjalanan custom ke spot terbaik Banyuwangi.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild variant="nature" size="lg">
                  <Link
                    href="https://wa.me/6282247266367?text=Halo%20Visit%20Banyuwangi,%20saya%20ingin%20konsultasi%20private%20trip%20Banyuwangi"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Konsultasi Private Trip
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/packages">Lihat Semua Paket</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="section-container py-14 md:py-16">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground md:text-4xl">
              Pilihan Private Tour Banyuwangi
            </h2>
            <p className="mt-3 max-w-3xl text-muted-foreground">
              Pilih private trip berdasarkan durasi perjalanan, rute destinasi, dan kebutuhan
              peserta. Estimasi biaya bisa disesuaikan dengan jumlah orang dan fasilitas.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <Link
                key={pkg.id}
                href={`/packages/${pkg.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  <img src={pkg.imageUrl} alt={pkg.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                    <Badge>{pkg.category.name}</Badge>
                    <Badge variant="secondary">{pkg.duration}</Badge>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="mb-2 text-xl font-bold text-foreground group-hover:text-accent">
                    {pkg.title}
                  </h3>
                  <p className="mb-5 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {pkg.description}
                  </p>
                  <div className="mt-auto border-t border-border/60 pt-4">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Estimasi biaya</p>
                    <p className="font-semibold text-accent">
                      {pkg.priceDisplay || `Rp ${pkg.price.toLocaleString("id-ID")}`}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
