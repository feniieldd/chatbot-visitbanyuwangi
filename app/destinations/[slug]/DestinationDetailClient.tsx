"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import Header from "@/app/_components/Header";
import Footer from "@/app/_components/Footer";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { usePackageCategories } from "@/hooks/use-category";
import { usePackages } from "@/hooks/use-package";
import type { Components } from "react-markdown";

// Markdown Content Component with image grouping
function MarkdownContent({ content }: { content: string }) {
  const isImageBlock = (block: string): boolean => {
    const trimmed = block.trim();
    if (!trimmed) return false;

    const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    const matches = trimmed.match(imageRegex);
    if (!matches) return false;

    const imageText = matches.join('');
    const ratio = imageText.length / trimmed.length;

    return ratio > 0.7 || trimmed.startsWith('![');
  };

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
      const images = extractImages(block);
      imageGroup.push(...images);

      const nextBlock = i + 1 < blocks.length ? blocks[i + 1].trim() : '';
      const nextIsImages = isImageBlock(nextBlock);

      if (!nextIsImages) {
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
  h4: ({ children }) => (
    <h4 className="scroll-mt-32 mb-3 mt-5 text-lg font-semibold text-foreground md:text-xl">
      {children}
    </h4>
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
};

function DestinationDetailSkeleton() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        {/* Hero Image Skeleton */}
        <div className="relative h-[60vh] w-full bg-muted animate-pulse" />

        {/* Destination Content Skeleton */}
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
            <div className="mb-8 flex items-center gap-6 border-b border-border pb-6">
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 animate-pulse rounded bg-muted" />
                <div className="h-4 w-32 animate-pulse rounded bg-muted" />
              </div>
            </div>

            {/* Content Skeleton */}
            <div className="space-y-4">
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}

interface DestinationDetailClientProps {
  destination: {
    id: string;
    title: string;
    description: string;
    location: string;
    imageUrl: string;
    content: string;
    categoryId: string;
    category: {
      id: string;
      slug: string;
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

export default function DestinationDetailClient({ destination }: DestinationDetailClientProps) {
  const { data: packageCategories = [] } = usePackageCategories();
  const { data: allPackages = [] } = usePackages({ published: true });

  // Get recommended package categories from destination recommendations
  const recommendedPackageCategories = useMemo(() => {
    const categoryIds = destination.recommendations
      .filter((rec: any) => rec.targetType === 'PackageCategory')
      .map((rec: any) => rec.targetId);
    return packageCategories.filter((cat) => categoryIds.includes(cat.id));
  }, [destination, packageCategories]);

  // If no recommendations, show all package categories (max 3)
  const displayedCategories = useMemo(() => {
    if (recommendedPackageCategories.length > 0) {
      return recommendedPackageCategories;
    }
    return packageCategories.slice(0, 3);
  }, [recommendedPackageCategories, packageCategories]);

  // Count packages per category
  const categoriesWithCount = useMemo(() => {
    return displayedCategories.map((cat) => ({
      ...cat,
      count: allPackages.filter((p) => p.categoryId === cat.id).length,
    }));
  }, [displayedCategories, allPackages]);

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        {/* Hero Image */}
        <div className="relative h-[60vh] w-full overflow-hidden">
          <img
            src={destination.imageUrl}
            alt={destination.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        </div>

        {/* Destination Content */}
        <article className="section-container -mt-32 relative z-10 pb-16">
          <div className="mx-auto max-w-3xl">
            {/* Category Badge */}
            <div className="mb-4">
              <Link
                href={`/destinations${destination.category?.slug ? `?category=${destination.category.slug}` : ""}`}
                className="inline-block rounded-full bg-accent/10 px-4 py-1.5 text-sm font-medium text-accent hover:bg-accent/20 transition-colors"
              >
                {destination.category?.name || "Destinasi"}
              </Link>
            </div>

            {/* Title */}
            <h1 className="mb-6 text-4xl font-bold text-foreground md:text-5xl">
              {destination.title}
            </h1>

            {/* Description */}
            <p className="mb-8 text-xl text-muted-foreground">
              {destination.description}
            </p>

            {/* Meta */}
            <div className="mb-8 flex flex-wrap items-center gap-6 text-sm text-muted-foreground border-b border-border pb-6">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-accent" />
                <span className="font-medium text-foreground">{destination.location}</span>
              </div>
            </div>

            {/* Content */}
            <div className="prose prose-lg max-w-none font-poppins">
              <MarkdownContent content={destination.content || ""} />
            </div>

          </div>
        </article>

        {/* Package Categories */}
        <section className="section-container py-16">
          <div className="mx-auto max-w-6xl">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold text-foreground md:text-3xl">
                Paket Wisata
              </h2>
            </div>
            <div className="flex justify-start gap-4">
              {categoriesWithCount.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/packages?category=${cat.slug}`}
                  className="group flex w-full max-w-sm flex-col overflow-hidden rounded-2xl bg-card shadow-md border border-border/50 transition-all duration-300 hover:shadow-lg text-left"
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
        </section>
      </main>

      <Footer />
    </>
  );
}
