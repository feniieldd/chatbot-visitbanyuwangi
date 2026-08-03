"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import Header from "@/app/_components/Header";
import Footer from "@/app/_components/Footer";
import type { Destination } from "@/services/destination.service";

interface Category {
  id: string;
  slug: string;
  name: string;
}

interface DestinationsClientProps {
  destinations: Destination[];
  categories: Category[];
  categoryParam: string;
  isLoading: boolean;
}

function DestinationSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-card">
          <div className="relative h-56 animate-pulse bg-muted" />
          <div className="flex flex-1 flex-col p-6">
            <div className="mb-2 h-6 w-3/4 animate-pulse rounded bg-muted" />
            <div className="mb-4 flex-grow space-y-2">
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
            </div>
            <div className="flex items-center justify-between border-t border-border/50 pt-4">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="h-4 w-16 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DestinationsClient({
  destinations,
  categories,
  categoryParam,
  isLoading,
}: DestinationsClientProps) {
  const activeCategory =
    categories.find((c) => c.slug === categoryParam) || categories[0];

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative bg-muted/30 py-20 md:py-28">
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
                Jelajahi Banyuwangi
              </motion.p>
              <h1 className="mb-4 text-4xl font-bold text-foreground md:text-5xl lg:text-6xl">
                Destinasi Wisata
              </h1>
              <p className="text-lg text-muted-foreground md:text-xl">
                Temukan keindahan alam, pantai eksotis, dan kekayaan budaya
                di The Sunrise of Java.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Categories Filter */}
        <section className="border-b border-border">
          <div className="section-container py-4">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const isActive = cat.slug === categoryParam;
                return (
                  <Link
                    key={cat.id}
                    href={`/destinations${cat.slug ? `?category=${cat.slug}` : ""}`}
                    className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-accent text-white"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {cat.name}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Results Count */}
        <section className="section-container py-6">
          <p className="text-sm text-muted-foreground">
            Menampilkan <span className="font-semibold text-foreground">{isLoading ? "..." : destinations.length}</span> destinasi
            {activeCategory?.name !== "Semua" && (
              <span> untuk kategori <span className="font-semibold text-accent">{activeCategory?.name}</span></span>
            )}
          </p>
        </section>

        {/* Destinations Grid */}
        <section className="section-container pb-20">
          {isLoading ? (
            <DestinationSkeleton />
          ) : destinations.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {destinations.map((destination, index) => (
                <motion.div
                  key={destination.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    href={`/destinations/${destination.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    {/* Image */}
                    <div className="relative h-56 overflow-hidden">
                      <img
                        src={destination.imageUrl}
                        alt={destination.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute top-4 left-4">
                        <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-medium text-white">
                          {destination.category?.name || "Umum"}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="mb-2 text-xl font-bold text-foreground group-hover:text-accent transition-colors">
                        {destination.title}
                      </h3>
                      <p className="mb-4 flex-grow text-sm text-muted-foreground line-clamp-2">
                        {destination.description}
                      </p>
                      <div className="flex items-center justify-between border-t border-border/50 pt-4">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span>{destination.location}</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm font-medium text-primary group-hover:text-accent transition-colors">
                          <span>Lihat</span>
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center">
              <p className="text-lg text-muted-foreground">
                Tidak ada destinasi yang ditemukan untuk kategori ini.
              </p>
              <Link
                href="/destinations"
                className="mt-4 inline-block text-accent hover:underline"
              >
                Lihat semua destinasi
              </Link>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
