"use client";

import Link from "next/link";
import Image from "next/image";
import { MapPin, Mail } from "lucide-react";
import { FaInstagram, FaTiktok, FaWhatsapp } from "react-icons/fa";
import logoWhite from "@/assets/logo-white.png";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="section-container py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="relative h-20 w-20 overflow-hidden rounded-xl">
                <Image
                  src={logoWhite}
                  alt="Visit Banyuwangi"
                  fill
                  className="object-cover scale-150"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold">Visit Banyuwangi</span>
                <span className="text-xs text-primary-foreground/70">The Sunrise of Java</span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-primary-foreground/80">
              Temukan keindahan menakjubkan dari permata tersembunyi di Jawa Timur. Dari keajaiban gunung berapi hingga pantai yang asri, rasakan budaya Indonesia yang autentik.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 text-lg font-semibold">Jelajahi</h4>
            <ul className="space-y-3">
              {["Destinasi", "Paket Wisata", "Event & Budaya", "Panduan Wisata", "Galeri"].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-sm text-primary-foreground/80 transition-colors hover:text-primary-foreground">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="mb-4 text-lg font-semibold">Kategori</h4>
            <ul className="space-y-3">
              {["Alam & Gunung", "Pantai & Pesisir", "Budaya & Warisan", "Wisata Kuliner", "Petualangan"].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-sm text-primary-foreground/80 transition-colors hover:text-primary-foreground">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-4 text-lg font-semibold">Hubungi Kami</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-primary-foreground/80">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Jalan Padjajaran Gang 2 No 41 RT 02 RW 04 Tamanbaru, Banyuwangi</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-primary-foreground/80">
                <FaWhatsapp className="h-4 w-4 shrink-0" />
                <span>082247266367</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-primary-foreground/80">
                <Mail className="h-4 w-4 shrink-0" />
                <span>visitbanyuwangi727@gmail.com</span>
              </li>
            </ul>
            {/* Social Media */}
            <div className="mt-6 flex gap-4">
              <a
                href="https://instagram.com/visitbanyuwangi"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Kunjungi Instagram Visit Banyuwangi"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-foreground/10 transition-colors hover:bg-primary-foreground/20"
              >
                <FaInstagram className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">Instagram</span>
              </a>
              <a
                href="https://tiktok.com/@visitbanyuwangi"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Kunjungi TikTok Visit Banyuwangi"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-foreground/10 transition-colors hover:bg-primary-foreground/20"
              >
                <FaTiktok className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">TikTok</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 border-t border-primary-foreground/20 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
            <p className="text-sm text-primary-foreground/60">
              © {currentYear} Visit Banyuwangi. Hak Cipta Dilindungi.
            </p>
            <p className="text-sm text-primary-foreground/60 font-medium">
              PT VISIT MEDIA CREATIVE
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
