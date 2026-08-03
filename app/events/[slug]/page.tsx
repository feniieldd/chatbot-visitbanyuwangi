import { notFound } from "next/navigation";
import Link from "next/link";
import { Calendar, MapPin } from "lucide-react";
import Header from "@/app/_components/Header";
import Footer from "@/app/_components/Footer";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getEventBySlug, getAllEvents } from "@/lib/events";
import { EventStructuredData, BreadcrumbStructuredData } from "@/components/structured-data";
import type { Components } from "react-markdown";
import Image from "next/image";
import type { Metadata } from "next";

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
    <p className="mb-5 leading-7 text-muted-foreground md:text-base">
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
    <li className="leading-relaxed text-muted-foreground md:text-base">
      {children}
    </li>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">
      {children}
    </strong>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      className="text-primary underline underline-offset-4 hover:text-accent transition-colors"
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
        className="rounded-lg my-6 max-w-full h-auto"
        {...props}
      />
    );
  },
};

export async function generateStaticParams() {
  const events = getAllEvents();
  return events.map((event) => ({
    slug: event.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = getEventBySlug(slug);

  if (!event) {
    return {
      title: "Event Tidak Ditemukan",
    };
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";
  const eventDate = new Date(event.date);
  const isValidDate = !isNaN(eventDate.getTime());

  return {
    title: event.title,
    description: event.description,
    alternates: {
      canonical: `${baseUrl}/events/${slug}`,
    },
    openGraph: {
      type: "article",
      title: event.title,
      description: event.description,
      url: `${baseUrl}/events/${slug}`,
      images: [
        {
          url: event.imageSrc,
          width: 1200,
          height: 630,
          alt: event.title,
        },
      ],
      siteName: "Visit Banyuwangi",
      publishedTime: isValidDate ? eventDate.toISOString() : undefined,
      tags: ["Event", "Banyuwangi", "Festival"],
    },
    twitter: {
      card: "summary_large_image",
      title: event.title,
      description: event.description,
      images: [event.imageSrc],
    },
  };
}

async function getEvent(slug: string) {
  try {
    return getEventBySlug(slug);
  } catch (error) {
    console.error("Error loading event:", error);
    return null;
  }
}

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEvent(slug);

  if (!event) {
    console.log("Event not found for slug:", slug);
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://visitbanyuwangi.com";
  const eventDate = new Date(event.date);
  const isValidDate = !isNaN(eventDate.getTime());

  return (
    <>
      {/* Structured Data for SEO */}
      <EventStructuredData
        name={event.title}
        description={event.description}
        image={event.imageSrc}
        url={`${baseUrl}/events/${slug}`}
        startDate={isValidDate ? eventDate.toISOString() : event.date}
        location={event.location}
      />
      <BreadcrumbStructuredData
        items={[
          { name: "Home", url: `${baseUrl}/` },
          { name: "Event", url: `${baseUrl}/events` },
          { name: event.title, url: `${baseUrl}/events/${slug}` },
        ]}
      />

      <Header />
      <main className="min-h-screen bg-background">
        {/* Hero Image */}
        <div className="relative h-[60vh] w-full overflow-hidden">
          <Image
            src={event.image}
            alt={event.title}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        </div>

        {/* Event Content */}
        <article className="section-container -mt-32 relative z-10 pb-16">
          <div className="mx-auto max-w-3xl">
            {/* Title */}
            <h1 className="mb-6 text-4xl font-bold text-foreground md:text-5xl">
              {event.title}
            </h1>

            {/* Description */}
            <p className="mb-8 text-xl text-muted-foreground">
              {event.description}
            </p>

            {/* Meta */}
            <div className="mb-8 flex flex-wrap items-center gap-6 text-sm text-muted-foreground border-b border-border pb-6">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-accent" />
                <span className="font-medium text-foreground">{event.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-accent" />
                <span className="font-medium text-foreground">{event.location}</span>
              </div>
            </div>

            {/* Content */}
            <div className="prose prose-lg max-w-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={MarkdownComponents}
              >
                {event.content || ""}
              </ReactMarkdown>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
