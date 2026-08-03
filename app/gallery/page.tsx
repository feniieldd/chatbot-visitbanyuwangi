import type { Metadata } from "next";
import GalleryPageContent from "./gallery-page-content";

export const metadata: Metadata = {
  title: "Galeri Foto Wisata Banyuwangi",
  description: "Lihat kumpulan foto destinasi wisata Banyuwangi, mulai dari alam, pantai, budaya, hingga pengalaman perjalanan bersama Visit Banyuwangi.",
  alternates: {
    canonical: "/gallery",
  },
  openGraph: {
    type: "website",
    title: "Galeri Foto Wisata Banyuwangi",
    description: "Lihat kumpulan foto destinasi wisata Banyuwangi, mulai dari alam, pantai, budaya, hingga pengalaman perjalanan.",
    url: "/gallery",
    siteName: "Visit Banyuwangi",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Galeri Foto Wisata Banyuwangi",
    description: "Kumpulan foto destinasi wisata Banyuwangi dan pengalaman perjalanan.",
    images: ["/favicon.png"],
  },
};

export default function GalleryPage() {
  return <GalleryPageContent />;
}
