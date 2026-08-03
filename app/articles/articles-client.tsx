"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { User, Calendar } from "lucide-react";
import Header from "@/app/_components/Header";
import Footer from "@/app/_components/Footer";
import type { Article } from "@/services/article.service";
import { useArticles } from "@/hooks/use-article";

const categories = [
  { name: "Semua", value: "" },
  { name: "Wisata", value: "wisata" },
  { name: "Budaya", value: "budaya" },
  { name: "Kuliner", value: "kuliner" },
  { name: "Tips", value: "tips" },
];

function ArticleSkeleton() {
  return (
    <div className="flex h-full flex-col rounded-2xl bg-card overflow-hidden shadow-card">
      <div className="relative h-48 w-full bg-muted">
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="mb-3 h-6 w-20 animate-pulse rounded-full bg-white/30" />
          <div className="h-6 w-3/4 animate-pulse rounded bg-white/30" />
        </div>
      </div>
      <div className="p-4">
        <div className="mb-auto flex-grow space-y-2">
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
        </div>
      <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-3">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 animate-pulse rounded bg-muted" />
          <div className="h-3 w-20 animate-pulse rounded bg-muted" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 animate-pulse rounded bg-muted" />
          <div className="h-3 w-16 animate-pulse rounded bg-muted" />
        </div>
      </div>
      </div>
    </div>
  );
}

export default function ArticlesClient() {
  const { data: articles = [], isLoading, error } = useArticles({ published: true });

  if (error) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-background">
          <section className="section-container py-20">
            <div className="text-center text-red-500">Error loading articles</div>
          </section>
        </main>
      </>
    );
  }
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
                Informasi Wisata
              </motion.p>
              <h1 className="mb-4 text-4xl font-bold text-foreground md:text-5xl lg:text-6xl">
                Artikel & Panduan
              </h1>
              <p className="text-lg text-muted-foreground md:text-xl">
                Temukan informasi lengkap tentang wisata, budaya, kuliner,
                dan tips untuk menjelajahi Banyuwangi.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Articles Count */}
        <section className="section-container py-6">
          <p className="text-sm text-muted-foreground">
            Menampilkan <span className="font-semibold text-foreground">{isLoading ? "..." : articles.length}</span> artikel
          </p>
        </section>

        {/* Articles Grid */}
        <section className="section-container pb-20">
          {isLoading ? (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <ArticleSkeleton key={index} />
              ))}
            </div>
          ) : articles.length > 0 ? (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((article, index) => (
                <motion.div
                  key={article.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    href={`/articles/${article.slug}`}
                    className="group flex h-full flex-col rounded-2xl bg-card overflow-hidden shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-lg"
                  >
                    <div className="relative h-48 w-full overflow-hidden">
                      {article.coverImage ? (
                        <img
                          src={article.coverImage}
                          alt={article.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="h-full w-full bg-muted" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-6">
                        <div className="mb-3 inline-block rounded-full bg-accent/90 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                          {article.category?.name || "Umum"}
                        </div>
                        <h3 className="text-xl font-semibold text-white transition-colors group-hover:text-accent line-clamp-2">
                          {article.title}
                        </h3>
                      </div>
                    </div>
                    <div className="p-4">
                    <p className="mb-auto flex-grow text-sm text-muted-foreground line-clamp-3">
                      {article.description}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-3 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <User className="h-3 w-3" />
                        <span>{article.author}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3 w-3" />
                        <span>{new Date(article.publishedAt || article.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</span>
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
                Belum ada artikel yang tersedia.
              </p>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
