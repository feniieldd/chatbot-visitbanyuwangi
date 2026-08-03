"use client";

import { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { usePackageCategories } from "@/hooks/use-category";
import { usePackages } from "@/hooks/use-package";

interface PackageCategoryWithCount {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  count: number;
}

export function PackageCategoriesSection() {
  const { data: categories = [] } = usePackageCategories();
  const { data: packages = [] } = usePackages({ published: true });

  const categoriesWithCount = useMemo(() => {
    if (categories.length === 0) {
      return [];
    }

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

    return sortedCategories.map((category) => {
      const count = packages.filter(
        (pkg) => pkg.categoryId === category.id
      ).length;

      return {
        id: category.id,
        slug: category.slug,
        name: category.name,
        description: category.description,
        imageUrl: category.imageUrl,
        count,
      };
    });
  }, [categories, packages]);

  if (categoriesWithCount.length === 0) {
    return null;
  }

  return (
    <section className="relative bg-muted/50 py-20 md:py-28">
      <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-transparent to-background/30" />

      <div className="section-container relative">
        <div className="mb-14 max-w-xl">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-accent"
          >
            Pilih Jenis Perjalanan
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mb-5 text-3xl font-bold text-foreground md:text-4xl lg:text-5xl"
          >
            Paket Wisata
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="text-base leading-relaxed text-muted-foreground md:text-lg"
          >
            Temukan paket wisata yang sesuai dengan preferensi dan durasi perjalanan Anda di Banyuwangi.
          </motion.p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {categoriesWithCount.map((cat, index) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08, duration: 0.5 }}
            >
              <Link
                href={`/packages?category=${cat.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border/40 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:border-border hover:bg-card hover:shadow-md"
              >
                <div className="relative aspect-square overflow-hidden bg-muted">
                  {cat.imageUrl ? (
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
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
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
