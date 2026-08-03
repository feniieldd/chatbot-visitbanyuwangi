"use client";

import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/admin": { title: "Dashboard", subtitle: "Ringkasan konten Anda" },
  "/admin/articles": { title: "Artikel", subtitle: "Kelola cerita perjalanan" },
  "/admin/articles/new": { title: "Tulis Artikel", subtitle: "Bagikan cerita wisata di Banyuwangi" },
  "/admin/destinations": { title: "Destinasi", subtitle: "Kelola tempat wisata" },
  "/admin/packages": { title: "Paket Wisata", subtitle: "Kelola paket wisata" },
  "/admin/gallery": { title: "Galeri", subtitle: "Kelola foto galeri" },
  "/admin/categories": { title: "Kategori", subtitle: "Kelola kategori konten" },
};

export function AdminTopBar() {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  // Get user initial for avatar
  const getUserInitial = () => {
    if (!user?.name) return "A";
    return user.name.charAt(0).toUpperCase();
  };

  // Try to find exact match first
  let pageInfo = pageTitles[pathname];

  // If no exact match, try to match parent route
  if (!pageInfo) {
    const pathSegments = pathname.split("/");
    if (pathSegments.length > 2) {
      const parentPath = `/${pathSegments[1]}/${pathSegments[2]}`;
      const parentInfo = pageTitles[parentPath];
      if (parentInfo) {
        // For edit pages, modify the title
        if (pathname.includes("/edit")) {
          pageInfo = {
            title: "Edit " + parentInfo.title,
            subtitle: parentInfo.subtitle,
          };
        } else {
          pageInfo = parentInfo;
        }
      }
    }
  }

  const title = pageInfo?.title || "Admin";
  const subtitle = pageInfo?.subtitle || "Manajemen Konten";

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="flex items-center justify-between px-6 py-3">
        {/* Breadcrumb / Title Area */}
        <div>
          <h1 className="text-base font-semibold text-foreground">{title}</h1>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>

        {/* User Display */}
        <div className="flex items-center gap-2">
          <Avatar className="w-7 h-7">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
              {isLoading ? "..." : getUserInitial()}
            </AvatarFallback>
          </Avatar>
          <div className="hidden sm:block">
            <p className="text-xs font-medium text-foreground">
              {isLoading ? "Memuat..." : user?.name || "Admin"}
            </p>
            <p className="text-[10px] text-muted-foreground">
              {isLoading ? "..." : user?.email || "admin@banyuwangi.com"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
