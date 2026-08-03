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
  title: "Open Trip Banyuwangi - Kawah Ijen, Baluran, Menjangan & Tabuhan",
  description:
    "Open trip Banyuwangi untuk liburan hemat ke Kawah Ijen, Baluran, De Djawatan, Pulau Merah, Menjangan, Tabuhan, dan Green Island bersama tim lokal.",
  alternates: {
    canonical: "/open-trip-banyuwangi",
  },
  openGraph: {
    type: "website",
    title: "Open Trip Banyuwangi",
    description:
      "Pilih open trip Banyuwangi untuk rute Kawah Ijen, Baluran, De Djawatan, Pulau Merah, Menjangan, Tabuhan, dan Green Island.",
    url: "/open-trip-banyuwangi",
    siteName: "Visit Banyuwangi",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Open Trip Banyuwangi",
    description: "Open trip Banyuwangi hemat bersama tim lokal Visit Banyuwangi.",
    images: ["/favicon.png"],
  },
};

export default async function OpenTripBanyuwangiPage() {
  const packages = await db.package.findMany({
    where: {
      published: true,
      OR: [
        { slug: { contains: "opentrip" } },
        { title: { contains: "open", mode: "insensitive" } },
        { category: { slug: { contains: "opentrip" } } },
      ],
    },
    include: { category: true },
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
  });

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Open Trip Banyuwangi",
    description: "Daftar pilihan open trip Banyuwangi bersama Visit Banyuwangi.",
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
                Open Trip Banyuwangi
              </p>
              <h1 className="mb-5 text-4xl font-bold text-foreground md:text-5xl lg:text-6xl">
                Open Trip Banyuwangi Hemat ke Kawah Ijen, Baluran, Menjangan & Tabuhan
              </h1>
              <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground md:text-xl">
                Gabung jadwal open trip Banyuwangi untuk eksplor destinasi favorit dengan
                biaya lebih ringan. Cocok untuk solo traveler, pasangan, dan grup kecil yang
                ingin liburan praktis tanpa menyusun itinerary dari nol.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild variant="nature" size="lg">
                  <Link
                    href="https://wa.me/6282247266367?text=Halo%20Visit%20Banyuwangi,%20saya%20ingin%20info%20open%20trip%20Banyuwangi"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Tanya Jadwal Open Trip
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/calendar">Cek Kalender Trip</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="section-container py-14 md:py-16">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground md:text-4xl">
              Pilihan Open Trip Banyuwangi
            </h2>
            <p className="mt-3 max-w-3xl text-muted-foreground">
              Paket berikut menargetkan rute open trip populer seperti Kawah Ijen,
              Baluran, De Djawatan, Pulau Merah, Menjangan, Tabuhan, dan Green Island.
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
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Mulai dari</p>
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
