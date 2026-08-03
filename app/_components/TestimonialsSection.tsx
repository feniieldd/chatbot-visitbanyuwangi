"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote, User } from "lucide-react";
import { useTestimonials } from "@/hooks/use-testimonial";

const TestimonialsSection = () => {
  // Fetch testimonials from API
  const { data: testimonials = [] } = useTestimonials();

  // Show up to 10 testimonials
  const displayTestimonials = useMemo(() => {
    return testimonials.slice(0, 10);
  }, [testimonials]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(1);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Calculate items per page based on window size
  useEffect(() => {
    const updateItemsPerPage = () => {
      if (typeof window !== "undefined") {
        if (window.innerWidth >= 1280) setItemsPerPage(4);
        else if (window.innerWidth >= 1024) setItemsPerPage(3);
        else if (window.innerWidth >= 768) setItemsPerPage(2);
        else setItemsPerPage(1);
      }
    };

    updateItemsPerPage();
    window.addEventListener("resize", updateItemsPerPage);
    return () => window.removeEventListener("resize", updateItemsPerPage);
  }, []);

  // Calculate total pages
  const totalPages = Math.ceil(displayTestimonials.length / itemsPerPage);

  // Track scroll position and update button states
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const updateScrollStates = () => {
      const { scrollLeft, scrollWidth, clientWidth } = container;
      setCanScrollLeft(scrollLeft > 10); // Small threshold for precision
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    };

    const handleScroll = () => {
      updateScrollStates();

      const cardWidth = container.firstChild
        ? (container.firstChild as HTMLElement).offsetWidth + 24 // gap-6 = 24px
        : container.offsetWidth;
      const newIndex = Math.round(container.scrollLeft / cardWidth);
      setActiveIndex(Math.min(newIndex, totalPages - 1));
    };

    // Initial check
    updateScrollStates();

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [totalPages, itemsPerPage, displayTestimonials.length]);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const { current } = scrollContainerRef;
      const cardWidth = current.firstChild
        ? (current.firstChild as HTMLElement).offsetWidth + 24
        : current.offsetWidth * 0.8;
      current.scrollBy({
        left: direction === "left" ? -cardWidth : cardWidth,
        behavior: "smooth",
      });
    }
  };

  const scrollToIndex = (index: number) => {
    if (scrollContainerRef.current) {
      const { current } = scrollContainerRef;
      const cardWidth = current.firstChild
        ? (current.firstChild as HTMLElement).offsetWidth + 24
        : current.offsetWidth;
      current.scrollTo({
        left: cardWidth * index,
        behavior: "smooth",
      });
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating
            ? "fill-yellow-400 text-yellow-400"
            : "text-muted-foreground/30"
        }`}
      />
    ));
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section id="testimonials" className="bg-background py-24">
      <div className="section-container">
        {/* Section Header */}
        <div className="mb-16 flex flex-col items-center justify-between gap-6 md:flex-row">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-3 text-sm font-medium uppercase tracking-widest text-accent"
            >
              Testimoni
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl font-bold text-foreground md:text-5xl"
            >
              Kata Mereka
            </motion.h2>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-2"
          >
            <button
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card transition-all hover:bg-accent hover:text-accent-foreground hover:border-accent disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-card disabled:hover:text-foreground disabled:hover:border-border"
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card transition-all hover:bg-accent hover:text-accent-foreground hover:border-accent disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-card disabled:hover:text-foreground disabled:hover:border-border"
              aria-label="Scroll right"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </motion.div>
        </div>

        {/* Horizontal Scroll Container */}
        <div
          ref={scrollContainerRef}
          className="flex gap-6 overflow-x-auto pb-8 scroll-smooth snap-x snap-mandatory scrollbar-hide"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {displayTestimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              variants={cardVariants}
              className="flex-shrink-0 w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] xl:w-[calc(25%-18px)] snap-start"
            >
              <div className="group relative h-full rounded-2xl bg-card p-8 shadow-soft transition-all duration-300 hover:-translate-y-2 hover:shadow-elevated">
                {/* Quote Icon */}
                <div className="absolute right-6 top-6 opacity-10">
                  <Quote className="h-16 w-16" />
                </div>

                {/* Header: Avatar + Name */}
                <div className="mb-6 flex items-center gap-4">
                  {testimonial.avatar ? (
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="h-14 w-14 rounded-full object-cover border-2 border-accent/20"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/10">
                      <User className="h-6 w-6 text-accent" />
                    </div>
                  )}
                  <div>
                    <h4 className="font-semibold text-foreground">
                      {testimonial.name}
                    </h4>
                    {testimonial.position && (
                      <p className="text-sm text-muted-foreground">
                        {testimonial.position}
                      </p>
                    )}
                  </div>
                </div>

                {/* Rating */}
                <div className="mb-4 flex gap-0.5">
                  {renderStars(testimonial.rating)}
                </div>

                {/* Comment */}
                <p className="text-muted-foreground line-clamp-4">
                  &ldquo;{testimonial.comment}&rdquo;
                </p>

                {/* Decorative Corner */}
                <div className="absolute bottom-0 right-0 h-16 w-16 overflow-hidden rounded-br-2xl">
                  <div className="absolute bottom-0 right-0 h-32 w-32 translate-y-1/2 translate-x-1/2 rounded-full bg-accent/5" />
                </div>
              </div>
            </motion.div>
          ))}

          {/* Empty state */}
          {displayTestimonials.length === 0 && (
            <div className="w-full text-center py-16">
              <p className="text-muted-foreground">
                Belum ada testimoni. Jadilah yang pertama memberikan testimoni!
              </p>
            </div>
          )}
        </div>

        {/* Scroll indicator */}
        {displayTestimonials.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-4 flex justify-center gap-2"
          >
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => scrollToIndex(i)}
                className="h-1.5 rounded-full transition-all duration-300 hover:bg-accent/40"
                style={{
                  width: activeIndex === i ? "2rem" : "0.75rem",
                  backgroundColor: activeIndex === i ? "hsl(var(--accent))" : "hsl(var(--accent) / 0.2)",
                }}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default TestimonialsSection;
