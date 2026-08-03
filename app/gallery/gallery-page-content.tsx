"use client";

import Header from "@/app/_components/Header";
import Footer from "@/app/_components/Footer";
import { useState, useMemo } from "react";
import { X, ZoomIn } from "lucide-react";
import { motion } from "framer-motion";
import { useGalleryItems } from "@/hooks/use-gallery";
import { useGalleryCategories } from "@/hooks/use-category";
import type { GalleryItem } from "@/services/gallery.service";

function GallerySkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-center">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="aspect-square animate-pulse rounded-2xl bg-muted"
        />
      ))}
    </div>
  );
}

export default function GalleryPage() {
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const { data: galleryItems = [], isLoading: isLoadingItems } = useGalleryItems(
    filter !== "all" ? { categoryId: filter } : undefined
  );
  const { data: categories = [], isLoading: isLoadingCategories } = useGalleryCategories();

  const categoryOptions = useMemo(() => [
    { id: "all", name: "Semua" },
    ...categories,
  ], [categories]);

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
                Galeri Foto
              </motion.p>
              <h1 className="mb-4 text-4xl font-bold text-foreground md:text-5xl lg:text-6xl">
                Keindahan Banyuwangi
              </h1>
              <p className="text-lg text-muted-foreground md:text-xl">
                Kumpulan foto-foto terbaik dari destinasi wisata di Banyuwangi
              </p>
            </motion.div>
          </div>
        </section>

        {/* Filter */}
        <section className="section-container py-8">
          <div className="flex flex-wrap justify-center gap-3">
            {categoryOptions.map((category) => (
              <button
                key={category.id}
                onClick={() => setFilter(category.id)}
                disabled={isLoadingCategories}
                className={`rounded-full px-6 py-2 text-sm font-medium transition-colors ${
                  filter === category.id
                    ? "bg-accent text-white"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </section>

        {/* Gallery Grid */}
        <section className="section-container pb-20">
          {isLoadingItems ? (
            <GallerySkeleton />
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-center"
            >
              {galleryItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedImage(item)}
                  className="group relative aspect-square overflow-hidden rounded-2xl cursor-pointer shadow-sm hover:shadow-lg transition-all duration-300"
                >
                  <img
                    src={item.url}
                    alt={item.title || ''}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <span className="inline-block rounded-full bg-accent/90 px-3 py-1 text-xs font-medium text-white mb-2">
                        {item.category?.name || "Umum"}
                      </span>
                      <h3 className="text-lg font-bold text-white mb-1">
                        {item.title || 'Tanpa judul'}
                      </h3>
                      <p className="text-sm text-white/80 line-clamp-2">
                        {item.description || ''}
                      </p>
                    </div>
                  </div>
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                      <ZoomIn className="h-5 w-5 text-white" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {!isLoadingItems && galleryItems.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-lg text-muted-foreground">
                Tidak ada foto untuk kategori ini.
              </p>
            </div>
          )}
        </section>
      </main>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-6xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute -top-12 right-0 text-white hover:text-accent transition-colors"
            >
              <X className="h-8 w-8" />
            </button>
            <div className="relative h-[70vh] rounded-2xl overflow-hidden">
              <img
                src={selectedImage.url}
                alt={selectedImage.title || ''}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="mt-4 text-center">
              <span className="inline-block rounded-full bg-accent px-3 py-1 text-sm font-medium text-white mb-2">
                {selectedImage.category?.name || "Umum"}
              </span>
              <h3 className="text-xl font-bold text-white mb-2">
                {selectedImage.title || 'Tanpa judul'}
              </h3>
              <p className="text-muted-foreground">
                {selectedImage.description || ''}
              </p>
            </div>
          </motion.div>
        </div>
      )}

      <Footer />
    </>
  );
}
