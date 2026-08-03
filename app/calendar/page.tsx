import type { Metadata } from "next";
import CalendarPageContent from "./calendar-page-content";

export const metadata: Metadata = {
  title: "Jadwal Trip Banyuwangi",
  description: "Cek jadwal trip Banyuwangi dan ketersediaan paket perjalanan untuk merencanakan kunjungan ke destinasi terbaik.",
  alternates: {
    canonical: "/calendar",
  },
  openGraph: {
    type: "website",
    title: "Jadwal Trip Banyuwangi",
    description: "Cek jadwal trip Banyuwangi dan ketersediaan paket perjalanan untuk merencanakan kunjungan ke destinasi terbaik.",
    url: "/calendar",
    siteName: "Visit Banyuwangi",
    images: ["/favicon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jadwal Trip Banyuwangi",
    description: "Cek jadwal dan ketersediaan trip Banyuwangi.",
    images: ["/favicon.png"],
  },
};

export default function CalendarPage() {
  return <CalendarPageContent />;
}
