"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Clock, User, Calendar } from "lucide-react";
import Header from "@/app/_components/Header";
import Footer from "@/app/_components/Footer";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { usePackages } from "@/hooks/use-package";
import { usePackageCategories } from "@/hooks/use-category";
import type { Components } from "react-markdown";

// Markdown Content Component with image grouping
function MarkdownContent({ content }: { content: string }) {
  // Helper function to check if a block is primarily images
  const isImageBlock = (block: string): boolean => {
    const trimmed = block.trim();
    if (!trimmed) return false;

    // Check for inline markdown images: ![alt](url)
    const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    const matches = trimmed.match(imageRegex);
    if (!matches) return false;

    // Calculate what percentage of the block is images
    const imageText = matches.join('');
    const ratio = imageText.length / trimmed.length;

    // If images are more than 70% of the content, treat as image block
    return ratio > 0.7 || trimmed.startsWith('![');
  };

  // Helper function to extract individual images from a block
  const extractImages = (block: string): string[] => {
    const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    const images: string[] = [];
    let match;

    while ((match = imageRegex.exec(block)) !== null) {
      images.push(match[0]);
    }

    return images;
  };

  const blocks = content.split(/\n\n+/);
  const renderedBlocks: React.ReactNode[] = [];
  let imageGroup: string[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i].trim();
    const isEmpty = !block || block === '\n';

    const isImages = isImageBlock(block);

    if (isImages) {
      // Extract individual images from the block
      const images = extractImages(block);
      imageGroup.push(...images);

      // Check if next block is also images
      const nextBlock = i + 1 < blocks.length ? blocks[i + 1].trim() : '';
      const nextIsImages = isImageBlock(nextBlock);

      if (!nextIsImages) {
        // End of image group - render as grid
        if (imageGroup.length > 1) {
          renderedBlocks.push(
            <div key={`img-group-${i}`} className="flex flex-wrap justify-start gap-4 my-6">
              {imageGroup.map((imgMarkdown, idx) => (
                <div key={idx} className="overflow-hidden rounded-lg basis-[calc(33.333%-16px)] sm:basis-[calc(50%-16px)] lg:basis-[calc(33.333%-16px)] min-w-[200px]">
                  <img
                    src={imgMarkdown.match(/!\[([^\]]*)\]\(([^)]+)\)/)?.[2] || ''}
                    alt={imgMarkdown.match(/!\[([^\]]*)\]\(([^)]+)\)/)?.[1] || ''}
                    className="rounded-lg w-full h-auto object-cover"
                  />
                </div>
              ))}
            </div>
          );
        } else if (imageGroup.length === 1) {
          renderedBlocks.push(
            <ReactMarkdown
              key={`img-single-${i}`}
              remarkPlugins={[remarkGfm]}
              components={MarkdownComponents}
            >
              {imageGroup[0]}
            </ReactMarkdown>
          );
        }
        imageGroup = [];
      }
    } else {
      // Flush any pending image group
      if (imageGroup.length > 0) {
        if (imageGroup.length > 1) {
          renderedBlocks.push(
            <div key={`img-group-${i}`} className="flex flex-wrap justify-start gap-4 my-6">
              {imageGroup.map((imgMarkdown, idx) => (
                <div key={idx} className="overflow-hidden rounded-lg basis-[calc(33.333%-16px)] sm:basis-[calc(50%-16px)] lg:basis-[calc(33.333%-16px)] min-w-[200px]">
                  <img
                    src={imgMarkdown.match(/!\[([^\]]*)\]\(([^)]+)\)/)?.[2] || ''}
                    alt={imgMarkdown.match(/!\[([^\]]*)\]\(([^)]+)\)/)?.[1] || ''}
                    className="rounded-lg w-full h-auto object-cover"
                  />
                </div>
              ))}
            </div>
          );
        } else if (imageGroup.length === 1) {
          renderedBlocks.push(
            <ReactMarkdown
              key={`img-single-${i}`}
              remarkPlugins={[remarkGfm]}
              components={MarkdownComponents}
            >
              {imageGroup[0]}
            </ReactMarkdown>
          );
        }
        imageGroup = [];
      }

      // Render normal block
      renderedBlocks.push(
        <ReactMarkdown
          key={`block-${i}`}
          remarkPlugins={[remarkGfm]}
          components={MarkdownComponents}
        >
          {block + '\n\n'}
        </ReactMarkdown>
      );
    }
  }

  // Handle remaining images
  if (imageGroup.length > 0) {
    if (imageGroup.length > 1) {
      renderedBlocks.push(
        <div key="img-group-final" className="flex flex-wrap justify-start gap-4 my-6">
          {imageGroup.map((imgMarkdown, idx) => (
            <div key={idx} className="overflow-hidden rounded-lg basis-[calc(33.333%-16px)] sm:basis-[calc(50%-16px)] lg:basis-[calc(33.333%-16px)] min-w-[200px]">
              <img
                src={imgMarkdown.match(/!\[([^\]]*)\]\(([^)]+)\)/)?.[2] || ''}
                alt={imgMarkdown.match(/!\[([^\]]*)\]\(([^)]+)\)/)?.[1] || ''}
                className="rounded-lg w-full h-auto object-cover"
              />
            </div>
          ))}
        </div>
      );
    } else if (imageGroup.length === 1) {
      renderedBlocks.push(
        <ReactMarkdown
          key="img-single-final"
          remarkPlugins={[remarkGfm]}
          components={MarkdownComponents}
        >
          {imageGroup[0]}
        </ReactMarkdown>
      );
    }
  }

  return <>{renderedBlocks}</>;
}

// Custom components for markdown rendering
const MarkdownComponents: Components = {
  h2: ({ children }) => (
    <h2 className="scroll-mt-32 mb-5 mt-10 text-2xl font-bold text-foreground first:mt-0 md:text-3xl">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="scroll-mt-32 mb-3 mt-6 text-xl font-semibold text-foreground md:text-2xl">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mb-5 leading-7 text-muted-foreground md:text-base font-poppins">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="my-6 list-disc space-y-2 pl-6">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-6 list-decimal space-y-3 pl-6">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="leading-relaxed text-muted-foreground md:text-base font-poppins">
      {children}
    </li>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground font-poppins">
      {children}
    </strong>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      className="text-primary underline underline-offset-4 hover:text-accent transition-colors font-poppins"
    >
      {children}
    </a>
  ),
  img: ({ src, alt, ...props }) => {
    if (!src || src === "") return null;
    return (
      <img
        src={src}
        alt={alt || ""}
        className="rounded-lg w-full h-auto object-cover"
        {...props}
      />
    );
  },
  table: ({ children }) => (
    <div className="my-6 overflow-x-auto">
      <table className="min-w-full divide-y divide-border">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-muted/50">{children}</thead>
  ),
  th: ({ children }) => (
    <th className="px-4 py-3 text-left text-sm font-semibold text-foreground font-poppins">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-4 py-3 text-sm text-muted-foreground font-poppins">{children}</td>
  ),
  tbody: ({ children }) => (
    <tbody className="divide-y divide-border">{children}</tbody>
  ),
};

function ArticleDetailSkeleton() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        {/* Hero Image Skeleton */}
        <div className="relative h-[60vh] w-full bg-muted animate-pulse" />

        {/* Article Content Skeleton */}
        <article className="section-container -mt-32 relative z-10 pb-16">
          <div className="mx-auto max-w-3xl">
            {/* Category Badge Skeleton */}
            <div className="mb-4 h-8 w-24 animate-pulse rounded-full bg-muted" />

            {/* Title Skeleton */}
            <div className="mb-6 h-12 w-3/4 animate-pulse rounded bg-muted md:h-14" />

            {/* Description Skeleton */}
            <div className="mb-8 h-6 w-full animate-pulse rounded bg-muted" />
            <div className="mb-8 h-6 w-2/3 animate-pulse rounded bg-muted" />

            {/* Meta Skeleton */}
            <div className="mb-8 flex flex-wrap items-center gap-6 border-b border-border pb-6">
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-pulse rounded bg-muted" />
                <div className="h-4 w-32 animate-pulse rounded bg-muted" />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-pulse rounded bg-muted" />
                <div className="h-4 w-28 animate-pulse rounded bg-muted" />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-pulse rounded bg-muted" />
                <div className="h-4 w-20 animate-pulse rounded bg-muted" />
              </div>
            </div>

            {/* Content Skeleton */}
            <div className="space-y-4">
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}

interface ArticleDetailClientProps {
  article: {
    id: string;
    title: string;
    description: string;
    content: string;
    author: string;
    readTime: string;
    coverImage: string | null;
    publishedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    category: {
      id: string;
      name: string;
    } | null;
    recommendations: Array<{
      id: string;
      sourceType: string;
      sourceId: string;
      targetType: string;
      targetId: string;
      position: number | null;
      createdAt: Date;
    }>;
  };
}

export default function ArticleDetailClient({ article }: ArticleDetailClientProps) {
  const { data: packages = [] } = usePackages({ published: true });
  const { data: packageCategories = [] } = usePackageCategories();

  // Get recommended packages and categories from article recommendations
  const { recommendedPackages, recommendedPackageCategories } = useMemo(() => {
    const packageIds: string[] = [];
    const categoryIds: string[] = [];

    for (const rec of article.recommendations) {
      if (rec.targetType === 'Package') {
        packageIds.push(rec.targetId);
      } else if (rec.targetType === 'PackageCategory') {
        categoryIds.push(rec.targetId);
      }
    }

    return {
      recommendedPackages: packages.filter((p) => packageIds.includes(p.id)),
      recommendedPackageCategories: packageCategories.filter((cat) => categoryIds.includes(cat.id)),
    };
  }, [article, packages, packageCategories]);

  // Count packages per category
  const categoriesWithCount = useMemo(() => {
    return recommendedPackageCategories.map((cat) => ({
      ...cat,
      count: packages.filter((p) => p.categoryId === cat.id).length,
    }));
  }, [recommendedPackageCategories, packages]);

  const hasRecommendations = recommendedPackages.length > 0 || recommendedPackageCategories.length > 0;

  // Prepare display date
  const publishedDate = article.publishedAt || article.createdAt;

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        {/* Hero Image */}
        {article.coverImage && (
          <div className="relative h-[60vh] w-full overflow-hidden">
            <img
              src={article.coverImage}
              alt={article.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
          </div>
        )}

        {/* Article Content */}
        <article className={`section-container relative z-10 pb-16 ${article.coverImage ? '-mt-32' : 'py-16'}`}>
          <div className="mx-auto max-w-3xl">
            {/* Title */}
            <h1 className="mb-6 text-4xl font-bold text-foreground md:text-5xl">
              {article.title}
            </h1>

            {/* Description */}
            {article.description && (
              <p className="mb-8 text-xl text-muted-foreground">
                {article.description}
              </p>
            )}

            {/* Meta */}
            <div className="mb-8 flex flex-wrap items-center gap-6 text-sm text-muted-foreground border-b border-border pb-6">
              <span className="inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                {article.category?.name || "Artikel"}
              </span>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>{article.author}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{new Date(publishedDate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{article.readTime}</span>
              </div>
            </div>

            {/* Content */}
            <div className="prose prose-lg max-w-none font-poppins">
              <MarkdownContent content={article.content || ""} />
            </div>

            {/* Recommendations */}
            {hasRecommendations && (
              <div className="mt-12 pt-8 border-t border-border/50">
                {/* Recommended Package Categories */}
                {categoriesWithCount.length > 0 && (
                  <div className="mb-10">
                    <h2 className="mb-6 text-center text-2xl font-bold text-foreground md:text-3xl">
                      Paket Wisata Terkait
                    </h2>
                    <div className="flex flex-wrap justify-start gap-8">
                      {categoriesWithCount.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/packages?category=${cat.slug}`}
                          className="group flex w-full max-w-sm flex-col overflow-hidden rounded-2xl bg-card shadow-md border border-border/50 transition-all duration-300 hover:shadow-lg text-left"
                        >
                          {/* Image or placeholder */}
                          <div className="relative h-48 overflow-hidden bg-muted">
                            {cat.imageUrl ? (
                              <img
                                src={cat.imageUrl}
                                alt={cat.name}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-start bg-gradient-to-br from-accent/20 to-accent/5">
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
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recommended Packages */}
                {recommendedPackages.length > 0 && (
                  <div>
                    <h2 className="mb-6 text-center text-2xl font-bold text-foreground md:text-3xl">
                      Paket Wisata
                    </h2>
                    <div className="flex justify-start gap-4">
                      {recommendedPackages.slice(0, 3).map((pkg) => (
                        <Link
                          key={pkg.id}
                          href={`/packages/${pkg.slug}`}
                          className="group flex w-full max-w-sm flex-col overflow-hidden rounded-2xl bg-card shadow-md border border-border/50 transition-all duration-300 hover:shadow-lg text-left"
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
                          <div className="flex flex-1 flex-col p-4">
                            <h3 className="mb-2 text-base font-bold text-foreground group-hover:text-accent transition-colors line-clamp-1">
                              {pkg.title}
                            </h3>
                            <p className="mb-3 text-sm text-muted-foreground line-clamp-2">
                              {pkg.description}
                            </p>

                            <div className="mt-auto flex items-center justify-between text-sm">
                              <span className="font-medium text-accent">
                                {pkg.priceDisplay || `Rp ${pkg.price.toLocaleString("id-ID")}`}
                              </span>
                              <span className="text-muted-foreground group-hover:text-foreground transition-colors">
                                Lihat Detail →
                              </span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
