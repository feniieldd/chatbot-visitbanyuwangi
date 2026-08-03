"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { MapPin, ArrowRight } from "lucide-react";
import Link from "next/link";

import kawahIjen from "@/assets/hero-ijen.jpg";
import pulauMerah from "@/assets/pulau-merah.jpg";
import baluran from "@/assets/baluran.jpg";
import boomBeach from "@/assets/boom-beach.jpg";

export interface DestinationData {
  id: string;
  slug?: string;
  title: string;
  description: string;
  location: string;
  imageUrl: string;
  category?: {
    id: string;
    name: string;
  } | null;
}

interface FeaturedDestinationsProps {
  destinations?: DestinationData[];
}

const defaultDestinations: DestinationData[] = [
  {
    id: "kawah-ijen",
    title: "Kawah Ijen",
    description: "Saksikan api biru yang memikat dan danau kawah asam berwarna biru kehijauan saat matahari terbit.",
    imageUrl: kawahIjen.src,
    location: "Licin, Banyuwangi",
    category: { id: "alam", name: "Alam" },
  },
  {
    id: "pulau-merah",
    title: "Pulau Merah",
    description: "Pantai menakjubkan dengan pulau batu merah yang ikonik dan ombak surfing yang sempurna.",
    imageUrl: pulauMerah.src,
    location: "Pesanggaran, Banyuwangi",
    category: { id: "pantai", name: "Pantai" },
  },
  {
    id: "baluran-national-park",
    title: "Baluran National Park",
    description: "'Africa van Java' dengan pemandangan sabana dan satwa liar yang beragam.",
    imageUrl: baluran.src,
    location: "Wongsorejo, Banyuwangi",
    category: { id: "alam", name: "Alam" },
  },
  {
    id: "pantai-boom",
    title: "Pantai Boom",
    description: "Pantai bersejarah dengan air yang jernih dan warisan kolonial.",
    imageUrl: boomBeach.src,
    location: "Kota Banyuwangi",
    category: { id: "pantai", name: "Pantai" },
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
    },
  },
};

const FeaturedDestinations = ({ destinations = defaultDestinations }: FeaturedDestinationsProps) => {
  return (
    <section id="destinations" className="bg-background py-24">
      <div className="section-container">
        {/* Section Header */}
        <div className="mb-16 text-center">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-3 text-sm font-medium uppercase tracking-widest text-accent"
          >
            Jelajahi Destinasi Kami
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mb-4 text-4xl font-bold text-foreground md:text-5xl"
          >
            Tempat Wajib Dikunjungi
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mx-auto max-w-2xl text-lg text-muted-foreground"
          >
            Dari kawah vulkan hingga pantai yang asri, temukan keindahan alam yang beragam yang menjadikan Banyuwangi sebagai destinasi kelas dunia.
          </motion.p>
        </div>

        {/* Destination Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid gap-8 md:grid-cols-2 lg:grid-cols-4"
        >
          {destinations.map((destination) => (
            <motion.div key={destination.id} variants={cardVariants}>
              <Link
                href={`/destinations/${destination.slug || destination.id}`}
                className="group relative block h-[420px] overflow-hidden rounded-2xl shadow-card transition-shadow duration-300 hover:shadow-elevated"
              >
                {/* Image */}
                <Image
                  src={destination.imageUrl}
                  alt={destination.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  fill
                />

                {/* Gradient Overlay */}
                <div className="card-hover-overlay absolute inset-0 transition-opacity duration-300" />

                {/* Category Badge */}
                <div className="absolute left-4 top-4 rounded-full bg-primary/90 px-3 py-1 text-xs font-medium text-primary-foreground backdrop-blur-sm">
                  {destination.category?.name || "Destinasi"}
                </div>

                {/* Content */}
                <div className="absolute inset-x-0 bottom-0 p-6 text-primary-foreground">
                  <div className="mb-2 flex items-center gap-1 text-xs text-primary-foreground/80">
                    <MapPin className="h-3 w-3" />
                    <span>{destination.location}</span>
                  </div>
                  <h3 className="mb-2 text-xl font-bold">{destination.title}</h3>
                  <p className="mb-4 line-clamp-2 text-sm text-primary-foreground/80">
                    {destination.description}
                  </p>
                  <div className="flex items-center gap-2 text-sm font-medium text-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <span>Lihat Detail</span>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* View All Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 text-center"
        >
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 font-medium text-primary transition-colors hover:text-primary/80"
          >
            <span>Lihat Semua Destinasi</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturedDestinations;
