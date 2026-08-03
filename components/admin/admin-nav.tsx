"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  Mountain,
  Package,
  Image,
  Tags,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Calendar,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

const navSections = [
  {
    title: "Ringkasan",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "Konten",
    items: [
      { href: "/admin/articles", label: "Artikel", icon: FileText },
      { href: "/admin/destinations", label: "Destinasi", icon: Mountain },
      { href: "/admin/packages", label: "Paket Wisata", icon: Package },
      { href: "/admin/schedules", label: "Jadwal", icon: Calendar },
      { href: "/admin/gallery", label: "Galeri", icon: Image },
      { href: "/admin/testimonials", label: "Testimoni", icon: MessageSquare },
    ],
  },
  {
    title: "Organisasi",
    items: [
      { href: "/admin/categories", label: "Kategori", icon: Tags },
    ],
  },
];

export function AdminNav() {
  const pathname = usePathname();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="flex flex-col h-full">
      {/* Navigation Links */}
      <div className="flex-1 space-y-6 px-3 py-4">
        {navSections.map((section) => (
          <div key={section.title}>
            <h3 className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {section.title}
            </h3>
            <nav className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href ||
                  (item.href !== "/admin" && pathname?.startsWith(item.href + "/"));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`
                      group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative
                      ${isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                      }
                    `}
                  >
                    {/* Active indicator */}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary-foreground rounded-r-full" />
                    )}

                    {/* Icon */}
                    <item.icon className="w-4.5 h-4.5 flex-shrink-0" />

                    {/* Label */}
                    <span>{item.label}</span>

                    {/* Hover effect indicator */}
                    {!isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary rounded-r-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Logout Button - Bottom */}
      <div className="p-3 border-t border-border">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"
        >
          <LogOut className="w-4.5 h-4.5 flex-shrink-0" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
}
