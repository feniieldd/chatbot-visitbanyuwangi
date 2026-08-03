"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { useImages } from "@/hooks/use-images";
import { useState, useEffect, useCallback } from "react";
import heroImage from "@/assets/1.jpeg";

const HeroSection = () => {
  const { data } = useImages({ folder: "general" });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [loadedImages, setLoadedImages] = useState<Set<number>>(new Set());
  const [firstImageReady, setFirstImageReady] = useState(false);

  const images = data?.images || [];

  // Preload an image and track when it's loaded
  const preloadImage = useCallback((index: number) => {
    if (index >= images.length || loadedImages.has(index)) return;

    const img = new window.Image();
    img.src = images[index].url;
    img.onload = () => {
      setLoadedImages(prev => new Set([...prev, index]));

      // First image ready - start slider
      if (index === 0) {
        setFirstImageReady(true);
      }
    };
    img.onerror = () => {
      // Mark as loaded even on error to skip broken images
      setLoadedImages(prev => new Set([...prev, index]));
      if (index === 0) {
        setFirstImageReady(true);
      }
    };
  }, [images, loadedImages]);

  // Preload first image immediately
  useEffect(() => {
    if (images.length > 0) {
      preloadImage(0);
    }
  }, [images, preloadImage]);

  // Preload next image when current changes
  useEffect(() => {
    if (images.length > 1) {
      const nextIndex = (currentIndex + 1) % images.length;
      preloadImage(nextIndex);
    }
  }, [currentIndex, images.length, preloadImage]);

  // Auto-slide every 3 seconds (only after first image is ready)
  useEffect(() => {
    if (images.length <= 1 || !firstImageReady) return;

    const interval = setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [images.length, firstImageReady]);

  const scrollToDestinations = () => {
    document.getElementById("destinations")?.scrollIntoView({ behavior: "smooth" });
  };

  // Current image URL with fallback
  const currentImage = images[currentIndex]?.url || heroImage.src;
  const isCurrentLoaded = images.length > 0 ? loadedImages.has(currentIndex) : true;

  // Slide variants for left/right animation
  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? "100%" : "-100%",
      opacity: 1,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? "-100%" : "100%",
      opacity: 1,
    }),
  };

  return (
    <section className="relative h-screen min-h-175 w-full overflow-hidden">
      {/* Background Slider */}
      <div className="absolute inset-0">
        {/* Fallback/Loading state */}
        {!firstImageReady && (
          <Image
            src={heroImage}
            alt="Loading..."
            className="h-full w-full object-cover"
            fill
            priority
          />
        )}

        {/* Slider */}
        {firstImageReady && (
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div
              key={currentIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "tween", ease: "easeInOut", duration: 1 },
                opacity: { duration: 0.3 },
              }}
              className="absolute inset-0"
            >
              <Image
                src={currentImage}
                alt={`Slide ${currentIndex + 1}`}
                className="h-full w-full object-cover"
                fill
                priority={currentIndex === 0}
                sizes="100vw"
              />
            </motion.div>
          </AnimatePresence>
        )}
        <div className="hero-overlay absolute inset-0" />
      </div>

      {/* Loading Indicator */}
      {!firstImageReady && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/50">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent"
          />
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 flex h-full items-center">
        <div className="section-container w-full">
          <div className="pt-20">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mb-4 text-sm font-medium uppercase tracking-widest text-primary-foreground/80"
            >
              Selamat Datang di Permata Tersembunyi Jawa Timur
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="w-full mb-6 text-5xl font-bold leading-tight text-primary-foreground md:text-6xl lg:text-7xl"
            >
              Let's{" "}
              <span className="text-gradient-sunrise">Visit Banyuwangi</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="mb-8 text-2xl font-serif italic font-medium text-primary-foreground/90 md:text-3xl"
            >
              Kunjungi Banyuwangi, Anda Pasti Ingin Kembali
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="mb-10 max-w-3xl text-lg leading-relaxed text-primary-foreground/80"
            >
              Pilihan tepat liburan bareng anak-anak kreatif akamsi asli Banyuwangi. Mereka bukan hanya pemandu perjalanan, tapi teman jalan yang mengenalkan alam, budaya, dan cerita lokal dengan cara yang hangat dan autentik.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1 }}
              className="flex flex-wrap gap-4"
            >
            <Button asChild variant="hero" size="xl" className="gap-2">
              <Link href="https://wa.me/6282247266367?text=Halo%20Visit%20Banyuwangi,%20saya%20ingin%20memesan%20paket%20wisata" target="_blank" rel="noopener noreferrer">
                <FaWhatsapp className="h-6 w-6" />
                Pesan Sekarang
              </Link>
            </Button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.button
        onClick={scrollToDestinations}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-primary-foreground/70 transition-colors hover:text-primary-foreground"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="flex flex-col items-center gap-2"
        >
          <span className="text-sm font-medium">Scroll untuk menjelajah</span>
          <ChevronDown className="h-6 w-6" />
        </motion.div>
      </motion.button>
    </section>
  );
};

export default HeroSection;
