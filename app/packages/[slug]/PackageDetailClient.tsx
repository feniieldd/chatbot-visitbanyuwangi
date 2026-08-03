"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Info, Calendar } from "lucide-react";
import Header from "@/app/_components/Header";
import Footer from "@/app/_components/Footer";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { usePackages } from "@/hooks/use-package";
import { usePackageSchedules } from "@/hooks/use-schedule";
import { TripCalendar, type ScheduleDate } from "@/components/calendar";
import type { Components } from "react-markdown";
import { Skeleton } from "@/components/ui/skeleton";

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

function PackageDetailSkeleton() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        {/* Hero Image Skeleton */}
        <div className="relative h-[60vh] w-full bg-muted animate-pulse" />

        {/* Package Content Skeleton */}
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

            {/* Price Skeleton */}
            <div className="mb-10 rounded-2xl bg-muted/50 border border-border/50 p-6">
              <div className="h-8 w-40 animate-pulse rounded bg-muted mb-3" />
              <div className="h-10 w-48 animate-pulse rounded bg-muted" />
            </div>

            {/* Content Skeleton */}
            <div className="space-y-4">
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}

interface PackageDetailClientProps {
  pkg: {
    id: string;
    slug: string;
    title: string;
    description: string;
    duration: string;
    price: number;
    priceDisplay: string | null;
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

export default function PackageDetailClient({ pkg }: PackageDetailClientProps) {
  // Get recommended packages from API recommendations
  const recommendedPackageIds = useMemo(() => {
    return pkg.recommendations
      .filter((rec: any) => rec.targetType === 'Package')
      .map((rec: any) => rec.targetId);
  }, [pkg]);

  // Fetch the actual recommended packages
  const { data: allPackages = [] } = usePackages({ published: true });
  const recommendedPackages = useMemo(() => {
    if (recommendedPackageIds.length > 0) {
      return allPackages.filter((p) => recommendedPackageIds.includes(p.id));
    }
    return [];
  }, [allPackages, recommendedPackageIds]);

  // Fetch schedules for this package
  // Initialize current month on client side only to avoid hydration mismatch
  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const { data: schedules, isLoading: schedulesLoading } = usePackageSchedules(pkg.id, {
    month: currentMonth.getMonth() + 1,
    year: currentMonth.getFullYear(),
  });

  // Convert to ScheduleDate format
  const scheduleDates: ScheduleDate[] = schedules?.map((schedule) => ({
    date: new Date(schedule.date),
    status: schedule.status,
    hasSeat: schedule.hasSeat,
    packageTitle: pkg.title,
    notes: schedule.notes || undefined,
  })) || [];

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        {/* Hero Image */}
        <div className="relative h-[60vh] w-full overflow-hidden">
          <img
            src={pkg.imageUrl}
            alt={pkg.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        </div>

        {/* Package Content */}
        <article className="section-container -mt-32 relative z-10 pb-16">
          <div className="mx-auto max-w-3xl">
            {/* Category Badge */}
            <div className="mb-4">
              <Link
                href={`/packages${pkg.category?.slug ? `?category=${pkg.category.slug}` : ""}`}
                className="inline-block rounded-full bg-accent/10 px-4 py-1.5 text-sm font-medium text-accent hover:bg-accent/20 transition-colors"
              >
                {pkg.category?.name || "Paket Wisata"}
              </Link>
            </div>

            {/* Title */}
            <h1 className="mb-6 text-4xl font-bold text-foreground md:text-5xl">
              {pkg.title}
            </h1>

            {/* Description */}
            <p className="mb-8 text-xl text-muted-foreground">
              {pkg.description}
            </p>

            {/* Meta - Duration */}
            <div className="mb-8 flex flex-wrap items-center gap-6 text-sm text-muted-foreground border-b border-border pb-6">
              <div className="flex items-center gap-2">
                <Info className="h-5 w-5 text-accent" />
                <span className="font-medium text-foreground">{pkg.duration}</span>
              </div>
            </div>

            {/* Price Information */}
            <div className="mb-10 rounded-2xl bg-muted/50 border border-border/50 p-6">
              <div className="flex items-center gap-2 mb-3">
                <Info className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  Estimasi Biaya
                </span>
              </div>
              <p className="text-3xl font-semibold text-foreground mb-2">
                {pkg.priceDisplay || `Rp ${pkg.price.toLocaleString("id-ID")}`}
              </p>
              <p className="text-sm text-muted-foreground">
                Harga dapat berubah tergantung musim, jumlah peserta, dan penyedia jasa. Hubungi operator wisata lokal untuk informasi terbaru.
              </p>
            </div>

            {/* Schedule Calendar */}
            <div className="mb-10">
              <div className="flex items-center gap-2 mb-6">
                <Calendar className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold text-foreground">Jadwal Tersedia</h2>
              </div>

              {/* Calendar */}
              <div className="mb-6">
                {schedulesLoading ? (
                  <Skeleton className="w-full h-[500px] rounded-xl" />
                ) : (
                  <TripCalendar
                    schedules={scheduleDates}
                    currentMonth={currentMonth}
                    onMonthChange={setCurrentMonth}
                    minDate={new Date()}
                  />
                )}
              </div>
            </div>

            {/* Main Content */}
            {pkg.content && (
              <div className="prose prose-lg max-w-none font-poppins">
                <MarkdownContent content={pkg.content || ""} />
              </div>
            )}
          </div>
        </article>

        {/* Recommended Packages */}
        {recommendedPackages.length > 0 && (
          <section className="section-container py-16">
            <div className="mx-auto max-w-6xl text-center">
              <h2 className="mb-10 text-2xl font-bold text-foreground md:text-3xl">
                Paket Wisata Lainnya
              </h2>
              <div className="flex flex-wrap justify-start gap-6">
                {recommendedPackages.map((recPkg) => (
                  <Link
                    key={recPkg.id}
                    href={`/packages/${recPkg.slug}`}
                    className="group flex w-full flex-col overflow-hidden rounded-2xl bg-card shadow-md border border-border/50 transition-all duration-300 hover:shadow-lg text-left sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
                  >
                    {/* Image */}
                    <div className="relative aspect-square overflow-hidden">
                      <img
                        src={recPkg.imageUrl}
                        alt={recPkg.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="mb-2 text-lg font-bold text-foreground group-hover:text-accent transition-colors">
                        {recPkg.title}
                      </h3>
                      <p className="mb-4 text-sm text-muted-foreground line-clamp-2">
                        {recPkg.description}
                      </p>

                      <div className="mt-auto flex items-center justify-between text-sm">
                        <span className="font-medium text-accent">
                          {recPkg.priceDisplay || `Rp ${recPkg.price.toLocaleString("id-ID")}`}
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
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
