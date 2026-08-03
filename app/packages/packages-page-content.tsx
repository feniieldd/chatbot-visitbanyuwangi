"use client";

import { useMemo } from "react";
import { usePackages } from "@/hooks/use-package";
import { usePackageCategories } from "@/hooks/use-category";
import { use } from "react";
import Header from "@/app/_components/Header";
import Footer from "@/app/_components/Footer";
import PackagesClient from "./packages-client";

export default function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const resolvedParams = use(searchParams);
  const categoryParam = resolvedParams.category || "";

  const { data: categories = [] } = usePackageCategories();

  // Find category by slug to get the ID for filtering
  const selectedCategory = categories.find((cat) => cat.slug === categoryParam);

  const { data: packages = [], isLoading } = usePackages(
    selectedCategory ? { categoryId: selectedCategory.id, published: true } : { published: true }
  );

  // Count packages per category
  const categoriesWithCount = useMemo(() => {
    const order = [
      'opentrip',
      'opentrip-private-trip-one-day',
      'opentrip-private-2-day-1-night',
      'opentrip-private-3-day-2-night',
      'opentrip-private-4-day-3-night',
      'opentrip-private-tour-jeep',
    ];

    const sortedCategories = [...categories].sort((a, b) => {
      const indexA = order.indexOf(a.slug);
      const indexB = order.indexOf(b.slug);
      if (indexA === -1 && indexB === -1) return 0;
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA - indexB;
    });

    return sortedCategories.map((cat) => ({
      ...cat,
      count: packages.filter((p) => p.categoryId === cat.id).length,
    }));
  }, [categories, packages]);

  // If category is selected, show filtered packages
  if (categoryParam) {
    return <PackagesClient packages={packages} selectedCategory={categoryParam} categories={categories} isLoading={isLoading} />;
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative bg-muted/30 py-20 md:py-28">
          <div className="section-container">
            <div className="mx-auto max-w-3xl text-center">
              <p className="mb-3 text-sm font-medium uppercase tracking-widest text-accent">
                Paket Wisata
              </p>
              <h1 className="mb-4 text-4xl font-bold text-foreground md:text-5xl lg:text-6xl">
                Pilih Jenis Perjalanan
              </h1>
              <p className="text-lg text-muted-foreground md:text-xl">
                Temukan paket wisata yang sesuai dengan preferensi dan durasi perjalanan Anda di Banyuwangi.
              </p>
            </div>
          </div>
        </section>

        {/* Category Cards */}
        <section className="section-container py-16">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            {categoriesWithCount.map((cat) => (
              <a
                key={cat.id}
                href={`/packages?category=${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl bg-card shadow-md border border-border/50 transition-all duration-300 hover:shadow-lg"
              >
                {/* Image or placeholder */}
                <div className="relative aspect-square overflow-hidden bg-muted">
                  {cat.imageUrl ? (
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent/20 to-accent/5">
                      <span className="text-4xl font-bold text-accent/30">{cat.name.charAt(0)}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-xl font-bold text-white mb-1">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-white/80">
                      {cat.count} Paket
                    </p>
                  </div>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-5">
                  <p className="mb-4 text-sm text-muted-foreground line-clamp-3">
                    {cat.description || "Pilih paket wisata sesuai kebutuhan perjalanan Anda."}
                  </p>

                  <div className="mt-auto flex items-center text-sm font-medium text-accent group-hover:text-accent/80 transition-colors">
                    Lihat Paket
                    <svg className="ml-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
