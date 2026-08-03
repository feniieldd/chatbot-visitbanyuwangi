"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

import categoryNature from "@/assets/category-nature.jpg";
import categoryBeach from "@/assets/category-beach.jpg";
import categoryCulture from "@/assets/category-culture.jpg";
import categoryCulinary from "@/assets/category-culinary.jpg";

const categoryImages: Record<string, any> = {
  "Alam": categoryNature,
  "Pantai": categoryBeach,
  "Budaya": categoryCulture,
  "Kuliner": categoryCulinary,
};

export interface CategoryWithCount {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  count: number;
}

interface CategorySectionProps {
  categories?: CategoryWithCount[];
}

const defaultCategories: CategoryWithCount[] = [
  {
    id: "default-1",
    slug: "alam",
    name: "Alam",
    description: "Gunung berapi, air terjun, dan hutan yang asri",
    imageUrl: null,
    count: 15,
  },
  {
    id: "default-2",
    slug: "pantai",
    name: "Pantai",
    description: "Pantai yang menakjubkan dan teluk tersembunyi",
    imageUrl: null,
    count: 12,
  },
  {
    id: "default-3",
    slug: "budaya",
    name: "Budaya",
    description: "Tradisi Osing dan warisan lokal",
    imageUrl: null,
    count: 8,
  },
  {
    id: "default-4",
    slug: "kuliner",
    name: "Kuliner",
    description: "Hidangan lokal dan masakan tradisional",
    imageUrl: null,
    count: 10,
  },
];

const CategorySection = ({ categories = defaultCategories }: CategorySectionProps) => {
  return (
    <section id="categories" className="relative bg-muted/50 py-20 md:py-28">
      {/* Subtle gradient depth instead of pattern */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-transparent to-background/30" />
      
      <div className="section-container relative">
        {/* Section Header - Left aligned for editorial feel */}
        <div className="mb-14 max-w-xl">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-accent"
          >
            Telusuri Berdasarkan Kategori
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mb-5 text-3xl font-bold text-foreground md:text-4xl lg:text-5xl"
          >
 Apa yang Akan Dijelajahi
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="text-base leading-relaxed text-muted-foreground md:text-lg"
          >
Pilih jenis petualangan Anda dan temukan destinasi pilihan di seluruh Banyuwangi.
          </motion.p>
        </div>

        {/* Category Cards - Varied grid with organic spacing */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {categories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08, duration: 0.5 }}
            >
              <Link
                href={`/destinations?category=${category.slug || category.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border/40 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:border-border hover:bg-card hover:shadow-md"
              >
                {/* Image Thumbnail */}
                <div className="relative h-36 overflow-hidden">
                  {category.imageUrl ? (
                    <Image
                      src={category.imageUrl}
                      alt={category.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      fill
                    />
                  ) : (
                    <Image
                      src={categoryImages[category.name] || categoryNature}
                      alt={category.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      fill
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-card/20 to-transparent" />
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-5 md:p-6">
                  <h3 className="mb-2 text-lg font-semibold text-foreground">
                    {category.name}
                  </h3>
                  <p className="mb-4 flex-grow text-sm leading-relaxed text-muted-foreground">
                    {category.description || "Jelajahi destinasi menarik di kategori ini"}
                  </p>

                  {/* Meta - understated */}
                  <span className="text-xs font-medium text-muted-foreground/80">
                    {category.count} destinasi →
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategorySection;
