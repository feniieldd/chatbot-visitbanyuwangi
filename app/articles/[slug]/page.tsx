import { Metadata } from "next";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import ArticleDetailClient from "./ArticleDetailClient";
import { ArticleStructuredData, BreadcrumbStructuredData } from "@/components/structured-data";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

/**
 * Generate metadata for SEO
 */
export async function generateMetadata(context: RouteContext): Promise<Metadata> {
  const { slug } = await context.params;

  const article = await db.article.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!article) {
    return {
      title: "Artikel Tidak Ditemukan",
    };
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";
  const description = article.description
    ? article.description.slice(0, 160)
    : article.content?.replace(/<[^>]*>/g, "").slice(0, 160) || "";

  return {
    title: article.title,
    description,
    alternates: {
      canonical: `${baseUrl}/articles/${slug}`,
    },
    openGraph: {
      type: "article",
      title: article.title,
      description,
      url: `${baseUrl}/articles/${slug}`,
      images: article.coverImage
        ? [
            {
              url: article.coverImage,
              width: 1200,
              height: 630,
              alt: article.title,
            },
          ]
        : undefined,
      siteName: "Visit Banyuwangi",
      publishedTime: article.publishedAt?.toISOString() || article.createdAt.toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
      authors: [article.author],
      section: article.category?.name || undefined,
      tags: article.category?.name ? [article.category?.name] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description,
      images: article.coverImage ? [article.coverImage] : undefined,
    },
  };
}

/**
 * Fetch article data server-side
 */
async function getArticle(slug: string) {
  const article = await db.article.findUnique({
    where: { slug },
    include: {
      category: true,
    },
  });

  if (!article) return null;

  // Fetch recommendations
  const recommendations = await db.recommendation.findMany({
    where: {
      sourceType: "Article",
      sourceId: article.id,
    },
    orderBy: {
      position: "asc",
    },
  });

  return {
    ...article,
    recommendations,
  };
}

/**
 * Article page component (Server Component)
 */
export default async function ArticlePage(context: RouteContext) {
  const { slug } = await context.params;
  const article = await getArticle(slug);

  if (!article) {
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";
  const publishedDate = article.publishedAt || article.createdAt;

  return (
    <>
      {/* Server-side Structured Data for SEO */}
      <ArticleStructuredData
        headline={article.title}
        description={article.description}
        image={article.coverImage || `${baseUrl}/og-image.jpg`}
        datePublished={publishedDate.toISOString()}
        dateModified={article.updatedAt.toISOString()}
        author={article.author}
        url={`${baseUrl}/articles/${slug}`}
        articleSection={article.category?.name || undefined}
      />
      <BreadcrumbStructuredData
        items={[
          { name: "Home", url: `${baseUrl}/` },
          { name: "Artikel", url: `${baseUrl}/articles` },
          { name: article.title, url: `${baseUrl}/articles/${slug}` },
        ]}
      />
      <ArticleDetailClient article={article} />
    </>
  );
}

