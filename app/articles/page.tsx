import type { Metadata } from "next";
import ArticlesClient from "./articles-client";

export const metadata: Metadata = {
  title: "Artikel Wisata Banyuwangi",
  description: "Panduan wisata Banyuwangi, tips perjalanan, budaya Osing, kuliner lokal, dan waktu terbaik mengunjungi destinasi populer.",
  alternates: {
    canonical: "/articles",
  },
  openGraph: {
    type: "website",
    title: "Artikel Wisata Banyuwangi",
    description: "Panduan wisata Banyuwangi, tips perjalanan, budaya Osing, kuliner lokal, dan waktu terbaik mengunjungi destinasi populer.",
    url: "/articles",
    siteName: "Visit Banyuwangi",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Artikel Wisata Banyuwangi",
    description: "Panduan wisata Banyuwangi, tips perjalanan, budaya Osing, kuliner lokal, dan destinasi populer.",
    images: ["/favicon.png"],
  },
};

export default function ArticlesPage() {
  return <ArticlesClient />;
}
