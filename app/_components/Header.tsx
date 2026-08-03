"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import logoBlack from "@/assets/logo-black.png";

const navItems = [
  { label: "Beranda", href: "/" },
  { label: "Paket Wisata", href: "/packages" },
  { label: "Destinasi", href: "/destinations" },
  { label: "Kalender", href: "/calendar" },
  { label: "Artikel", href: "/articles" },
  { label: "Galeri", href: "/gallery" }
];

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50"
    >
      <div className="glass mx-2 mt-3 rounded-2xl px-4 py-2 shadow-card sm:mx-4 sm:mt-4 sm:px-6 sm:py-2 lg:max-w-7xl lg:mx-auto">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="relative h-14 w-14 overflow-hidden rounded-xl">
              <Image
                src={logoBlack}
                alt="Visit Banyuwangi"
                fill
                className="object-cover scale-150"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold text-foreground">
                Visit Banyuwangi
              </span>
              <span className="text-xs text-muted-foreground">
                The Sunrise of Java
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-4 md:gap-6 lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* CTA Button */}
          <div className="hidden lg:block">
            <Button asChild variant="nature" size="lg" className="gap-2">
              <Link href="https://wa.me/6282247266367?text=Halo%20Visit%20Banyuwangi,%20saya%20ingin%20memesan%20paket%20wisata" target="_blank" rel="noopener noreferrer">
                <FaWhatsapp className="h-5 w-5" />
                Pesan Sekarang
              </Link>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={isMenuOpen}
            className="rounded-lg p-2 text-foreground lg:hidden"
          >
            <span className="sr-only">{isMenuOpen ? "Tutup menu" : "Buka menu"}</span>
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 flex flex-col w-full border-t border-border pt-4 lg:hidden"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className="px-4 py-3 text-base font-medium text-foreground/80 hover:bg-muted hover:text-foreground rounded-lg transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <Button asChild variant="nature" className="my-2 w-full gap-2">
              <Link href="https://wa.me/6282247266367?text=Halo%20Visit%20Banyuwangi,%20saya%20ingin%20memesan%20paket%20wisata" target="_blank" rel="noopener noreferrer">
                <FaWhatsapp className="h-5 w-5" />
                Pesan Sekarang
              </Link>
            </Button>
          </motion.nav>
        )}
      </div>
    </motion.header>
  );
};

export default Header;
