"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Header from "@/app/_components/Header";
import Footer from "@/app/_components/Footer";
import type { Package, PackageCategory } from "@/services/package.service";

interface PackagesClientProps {
  packages: Package[];
  selectedCategory?: string;
  categories: PackageCategory[];
  isLoading: boolean;
}

function PackageSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="flex flex-col overflow-hidden rounded-2xl bg-card shadow-md">
          <div className="relative aspect-square animate-pulse bg-muted" />
          <div className="flex flex-1 flex-col p-5">
            <div className="mb-2 h-5 w-3/4 animate-pulse rounded bg-muted" />
            <div className="mb-4 h-4 w-full animate-pulse rounded bg-muted" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PackagesClient({ packages, selectedCategory, categories, isLoading }: PackagesClientProps) {
  const category = selectedCategory
    ? categories.find((c) => c.slug === selectedCategory)
    : null;

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background pt-16">
        {/* Hero Section */}
        <section className="relative bg-muted/30 py-12 md:py-16">
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto max-w-3xl text-center"
            >
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="mb-3 text-sm font-medium uppercase tracking-widest text-accent"
              >
                {category?.name || "Paket Wisata"}
              </motion.p>
              <h1 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">
                Paket Perjalanan
              </h1>
              <p className="text-lg text-muted-foreground">
                {category?.description || "Nikmati pengalaman terbaik di Banyuwangi dengan paket wisata lengkap."}
              </p>
            </motion.div>
          </div>
        </section>

        {/* Packages Count */}
        <section className="section-container py-6">
          <p className="text-sm text-muted-foreground">
            Menampilkan <span className="font-semibold text-foreground">{isLoading ? "..." : packages.length}</span> paket wisata
          </p>
        </section>

        {/* Packages Grid */}
        <section className="section-container pb-20">
          {isLoading ? (
            <PackageSkeleton />
          ) : packages.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg, index) => (
                <motion.div
                  key={pkg.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    href={`/packages/${pkg.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl bg-card shadow-md border border-border/50 transition-all duration-300 hover:shadow-lg"
                  >
                    {/* Image */}
                    <div className="relative aspect-square overflow-hidden">
                      <img
                        src={pkg.imageUrl}
                        alt={pkg.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="mb-2 text-lg font-bold text-foreground group-hover:text-accent transition-colors">
                        {pkg.title}
                      </h3>
                      <p className="mb-4 text-sm text-muted-foreground line-clamp-1">
                        {pkg.description}
                      </p>

                      <div className="mt-auto flex items-center justify-between text-sm">
                        <span className="font-medium text-accent">{pkg.priceDisplay || `Rp ${pkg.price.toLocaleString("id-ID")}`}</span>
                        <span className="text-muted-foreground group-hover:text-foreground transition-colors">
                          Lihat Detail →
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center">
              <p className="text-lg text-muted-foreground">
                Belum ada paket wisata yang tersedia untuk kategori ini.
              </p>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
