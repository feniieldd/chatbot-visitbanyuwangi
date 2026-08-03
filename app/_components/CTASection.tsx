"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MapPin, Compass, Sparkles } from "lucide-react";
import Link from "next/link";

const stats = [
  { label: "Destinasi", value: "40+" },
  { label: "Event Budaya", value: "70+" },
  { label: "Pengunjung per Tahun", value: "2Jt+" },
];

const CTASection = () => {
  return (
    <section className="relative overflow-hidden bg-primary py-24">
      {/* Decorative elements */}
      <div className="absolute inset-0 osing-pattern opacity-20" />
      <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
      <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />

      <div className="section-container relative z-10">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Left Content */}
          <div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="mb-6 text-4xl font-bold text-primary-foreground md:text-5xl"
            >
              Siap Menjelajahi{" "}
              <span className="text-accent">Banyuwangi</span>?
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="mb-8 max-w-lg text-lg text-primary-foreground/80"
            >
              Rencanakan petualangan Anda dengan panduan wisata lengkap, itinerary yang disarankan, dan tips dari orang dalam untuk menikmati destinasi terindah di Jawa Timur.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap gap-4"
            >
              <Button asChild variant="sunrise" size="xl" className="gap-2">
                <Link href="/packages">
                  <Compass className="h-5 w-5" />
                  Lihat Paket Wisata
                </Link>
              </Button>
            </motion.div>
          </div>

          {/* Right Stats */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="flex justify-center lg:justify-end"
          >
            <div className="grid grid-cols-3 gap-8">
              {stats.map((stat, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center text-center"
                >
                  <div className="mb-2 text-4xl font-bold text-accent md:text-5xl">
                    {stat.value}
                  </div>
                  <div className="text-sm text-primary-foreground/70">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
