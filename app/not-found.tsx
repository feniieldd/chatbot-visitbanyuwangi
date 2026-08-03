import Link from "next/link";
import { Home, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background osing-pattern relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />

      <div className="section-container relative z-10">
        <div className="max-w-2xl mx-auto text-center">
          {/* 404 Number with gradient */}
          <div className="mb-6 relative">
            <h1 className="text-[180px] font-bold leading-none text-gradient-sunrise opacity-90 select-none">
              404
            </h1>
            {/* Decorative underline */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-gradient-to-r from-primary via-accent to-secondary rounded-full" />
          </div>

          {/* Main message */}
          <div className="space-y-4 mb-8">
            <h2 className="text-3xl font-bold text-foreground">
              Halaman Tidak Ditemukan
            </h2>
            <p className="text-lg text-muted-foreground max-w-md mx-auto">
              Sepertinya Anda tersesat di tengah keindahan Banyuwangi. Mari kita kembali ke jalan yang benar.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/">
              <Button variant="nature" size="lg" className="gap-2">
                <Home className="w-5 h-5" />
                Kembali ke Beranda
              </Button>
            </Link>
            <Link href="/destinations">
              <Button variant="outline" size="lg" className="gap-2">
                <Compass className="w-5 h-5" />
                Jelajahi Destinasi
              </Button>
            </Link>
          </div>

          {/* Suggestion cards */}
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                title: "Destinasi Populer",
                href: "/destinations",
                description: "Kawah Ijen, Pulau Merah, dan banyak lagi"
              },
              {
                title: "Paket Wisata",
                href: "/packages",
                description: "Perjalanan tak terlupakan di Banyuwangi"
              },
              {
                title: "Artikel",
                href: "/articles",
                description: "Tips dan cerita perjalanan"
              },
            ].map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group p-5 rounded-xl border border-border bg-card hover:border-primary/50 hover:shadow-card transition-all duration-300 text-left"
              >
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors mb-1">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {item.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
