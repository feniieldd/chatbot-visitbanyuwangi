"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Clock, ArrowRight, User } from "lucide-react";
import Link from "next/link";
import { useArticles } from "@/hooks/use-article";
import { Article } from "@/services/article.service";

const ArticlesSection = () => {
  // Fetch articles from API
  const { data: apiArticles = [] } = useArticles({ published: true });

  // Show up to 3 published articles
  const articles = useMemo(() => {
    return apiArticles.slice(0, 3);
  }, [apiArticles]);
  return (
    <section id="articles" className="bg-muted py-24">
      <div className="section-container">
        {/* Section Header */}
        <div className="mb-16 flex flex-col items-center justify-between gap-6 md:flex-row">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-3 text-sm font-medium uppercase tracking-widest text-accent"
            >
              Informasi Wisata
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl font-bold text-foreground md:text-5xl"
            >
              Artikel & Panduan
            </motion.h2>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <Link
              href="/articles"
              className="inline-flex items-center gap-2 font-medium text-primary transition-colors hover:text-accent"
            >
              <span>Lihat Semua Artikel</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>

        {/* Articles Grid */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article, index) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Link
                href={`/articles/${article.slug}`}
                className="group flex h-full flex-col rounded-2xl bg-card p-8 shadow-soft transition-all duration-300 hover:-translate-y-2 hover:shadow-elevated"
              >
                <div className="mb-4 inline-block w-max rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                  {article.category?.name || "Artikel"}
                </div>
                <h3 className="mb-3 text-xl font-semibold text-foreground transition-colors group-hover:text-primary">
                  {article.title}
                </h3>
                <p className="mb-auto flex-grow text-muted-foreground">
                  {article.description}
                </p>
                <div className="mt-auto flex items-center justify-between border-t border-border/50 pt-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <span>{article.author}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{article.readTime}</span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ArticlesSection;
