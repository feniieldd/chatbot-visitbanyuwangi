import { getAllEvents } from "@/lib/events";
import { Metadata } from "next";
import ArticlesSection from "./_components/ArticlesSection";
import ChatbotBubble from "./_components/ChatbotBubble";
import CTASection from "./_components/CTASection";
import EventsSection from "./_components/EventsSection";
import Footer from "./_components/Footer";
import Header from "./_components/Header";
import HeroSection from "./_components/HeroSection";
import { HomeSections } from "./_components/HomeSections";
import TestimonialsSection from "./_components/TestimonialsSection";
import {
  WebSiteStructuredData,
  WebPageStructuredData,
  FAQStructuredData,
  AggregateRatingStructuredData,
} from "@/components/structured-data";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Paket Wisata Banyuwangi - Open Trip, Private Tour & Kawah Ijen",
    description: "Paket wisata Banyuwangi untuk open trip dan private tour ke Kawah Ijen, Baluran, Pulau Merah, Menjangan, Tabuhan, De Djawatan, dan destinasi terbaik.",
    applicationName: "Visit Banyuwangi",
    openGraph: {
      type: "website",
      url: baseUrl,
      title: "Paket Wisata Banyuwangi - Open Trip, Private Tour & Kawah Ijen",
      description: "Paket wisata Banyuwangi untuk open trip dan private tour ke Kawah Ijen, Baluran, Pulau Merah, Menjangan, Tabuhan, De Djawatan, dan destinasi terbaik.",
      siteName: "Visit Banyuwangi",
      images: [
        {
          url: "/favicon.png",
          width: 512,
          height: 512,
          alt: "Visit Banyuwangi",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Paket Wisata Banyuwangi - Open Trip, Private Tour & Kawah Ijen",
      description: "Paket wisata Banyuwangi untuk open trip, private tour, Kawah Ijen, Baluran, Menjangan, Tabuhan, dan Pulau Merah.",
      site: "@visitbanyuwangi",
      images: ["/favicon.png"],
    },
  };
}

export default function HomePage() {
  const events = getAllEvents();

  return (
    <div className="min-h-screen">
      <WebSiteStructuredData />
      <WebPageStructuredData
        name="Paket Wisata Banyuwangi"
        description="Paket wisata Banyuwangi terbaik dengan harga terjangkau. Destinasi lengkap Kawah Ijen, Baluran, Pulau Tabuhan."
        url={baseUrl}
      />
      <FAQStructuredData faqs={[
        {
          question: "Berapa harga paket wisata Banyuwangi?",
          answer: "Harga paket wisata Banyuwangi mulai dari Rp 270.000 per orang untuk open trip. Private tour tersedia dengan harga menyesuaikan jumlah peserta dan destinasi yang dipilih."
        },
        {
          question: "Apa saja destinasi wisata populer di Banyuwangi?",
          answer: "Destinasi populer di Banyuwangi meliputi Kawah Ijen dengan blue fire terkenal, Taman Nasional Baluran (Africa van Java), Pantai Plengkung (G-Land), Pulau Tabuhan, dan desa adat Osing."
        },
        {
          question: "Kapan waktu terbaik berkunjung ke Banyuwangi?",
          answer: "Waktu terbaik berkunjung ke Banyuwangi adalah antara April hingga Oktober saat cuaca cerah. Untuk melihat blue fire Kawah Ijen, berkunjahlah antara pukul 01.00-03.00 dini hari."
        },
        {
          question: "Bagaimana cara memesan paket wisata?",
          answer: "Pemesanan paket wisata dapat dilakukan melalui WhatsApp dengan klik tombol Pesan Sekarang di website. Tim kami akan membantu memilih paket yang sesuai dengan kebutuhan dan budget Anda."
        }
      ]} />
      <AggregateRatingStructuredData ratingValue={4.8} reviewCount={50} />
      <Header />
      <main>
        <HeroSection />
        <HomeSections />
        <EventsSection events={events} />
        <ArticlesSection />
        <TestimonialsSection />
        <CTASection />
      </main>
      <Footer />
      <ChatbotBubble />
    </div>
  );
}
