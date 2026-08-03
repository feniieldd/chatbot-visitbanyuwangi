import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "@/components/providers";
import { OrganizationStructuredData, LocalBusinessStructuredData, WebSiteJsonLd } from "@/components/structured-data";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: "Paket Wisata Banyuwangi - Open Trip & Private Tour",
  description: "Paket wisata Banyuwangi terbaik dengan harga terjangkau. Destinasi lengkap Kawah Ijen, Baluran, Pulau Tabuhan. Terpercaya melayani sejak 2017.",
  applicationName: "Visit Banyuwangi",
  authors: [{ name: "Visit Banyuwangi", url: baseUrl }],
  creator: "Visit Banyuwangi",
  publisher: "Visit Banyuwangi",
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
  alternates: {
    canonical: baseUrl,
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: baseUrl,
    title: "Paket Wisata Banyuwangi - Open Trip & Private Tour",
    description: "Paket wisata Banyuwangi terbaik dengan harga terjangkau. Destinasi lengkap Kawah Ijen, Baluran, Pulau Tabuhan. Terpercaya melayani sejak 2017.",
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
    site: "@visitbanyuwangi",
    title: "Paket Wisata Banyuwangi - Open Trip & Private Tour",
    description: "Paket wisata Banyuwangi terbaik dengan harga terjangkau. Destinasi lengkap Kawah Ijen, Baluran, Pulau Tabuhan.",
    images: ["/favicon.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    yandex: process.env.YANDEX_VERIFICATION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="alternate" hrefLang="id" href={baseUrl} />
        <link rel="alternate" hrefLang="en" href={baseUrl} />
        <link rel="alternate" hrefLang="ms" href={baseUrl} />
        <link rel="alternate" hrefLang="x-default" href={baseUrl} />
        {/* Server-side JSON-LD for immediate SEO rendering */}
        <WebSiteJsonLd />
      </head>
      <body
        className={`${inter.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <OrganizationStructuredData />
        <LocalBusinessStructuredData />
        <Providers>
          {children}
        </Providers>
        <Toaster />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-CYVQD9BPXP"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-CYVQD9BPXP');
          `}
        </Script>
      </body>
    </html>
  );
}
