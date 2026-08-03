"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Calendar, ArrowRight, MapPin } from "lucide-react";
import Link from "next/link";

interface Event {
  slug: string;
  title: string;
  description: string;
  date: string;
  location: string;
  image: any;
}

interface EventsSectionProps {
  events: Event[];
}

const EventsSection = ({ events }: EventsSectionProps) => {
  return (
    <section className="bg-background py-24">
      <div className="section-container">
        {/* Section Header */}
        <div className="mb-16 text-center">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-3 text-sm font-medium uppercase tracking-widest text-accent"
          >
            Rasakan Budayanya
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mb-4 text-4xl font-bold text-foreground md:text-5xl"
          >
 Event & Tradisi
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mx-auto max-w-2xl text-lg text-muted-foreground"
          >
            Rasakan kekayaan budaya Banyuwangi melalui festival yang meriah dan pertunjukan tradisional.
          </motion.p>
        </div>

        {/* Events Grid */}
        <div className="grid gap-8 lg:grid-cols-2">
          {events.map((event, index) => (
            <motion.div
              key={event.slug}
              initial={{ opacity: 0, x: index === 0 ? -40 : 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <Link
                href={`/events/${event.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl bg-card shadow-sm transition-all duration-300 hover:shadow-md md:flex-row"
              >
                {/* Image */}
                <div className="relative h-64 w-full overflow-hidden md:h-auto md:w-1/2">
                  <Image
                    src={event.image}
                    alt={event.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    fill
                  />
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col justify-center p-8">
                  <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{event.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span className="line-clamp-1">{event.location}</span>
                    </div>
                  </div>
                  <h3 className="mb-3 text-2xl font-bold text-foreground">
                    {event.title}
                  </h3>
                  <p className="mb-4 text-muted-foreground">
                    {event.description}
                  </p>
                  <div className="flex items-center gap-2 font-medium text-primary transition-colors group-hover:text-accent">
                    <span>Selengkapnya</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default EventsSection;
