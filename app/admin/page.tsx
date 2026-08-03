"use client";

import Link from "next/link";
import { FileText, Mountain, Package, Image, ArrowRight, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardStats } from "@/hooks/use-dashboard";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

const statIcons = {
  articles: { icon: FileText, color: "text-blue-600", bgColor: "bg-blue-100 dark:bg-blue-900/20" },
  destinations: { icon: Mountain, color: "text-green-600", bgColor: "bg-green-100 dark:bg-green-900/20" },
  packages: { icon: Package, color: "text-amber-600", bgColor: "bg-amber-100 dark:bg-amber-900/20" },
  gallery: { icon: Image, color: "text-purple-600", bgColor: "bg-purple-100 dark:bg-purple-900/20" },
};

const quickActions = [
  {
    href: "/admin/articles/new",
    icon: FileText,
    iconColor: "text-primary",
    iconBg: "bg-primary/10",
    title: "Artikel Baru",
    description: "Buat cerita perjalanan",
  },
  {
    href: "/admin/destinations/new",
    icon: Mountain,
    iconColor: "text-green-700 dark:text-green-400",
    iconBg: "bg-green-100 dark:bg-green-900/20",
    title: "Destinasi Baru",
    description: "Tambah tempat wisata",
  },
  {
    href: "/admin/packages/new",
    icon: Package,
    iconColor: "text-amber-700 dark:text-amber-400",
    iconBg: "bg-amber-100 dark:bg-amber-900/20",
    title: "Paket Baru",
    description: "Buat paket wisata",
  },
  {
    href: "/admin/gallery",
    icon: Image,
    iconColor: "text-purple-700 dark:text-purple-400",
    iconBg: "bg-purple-100 dark:bg-purple-900/20",
    title: "Upload Foto",
    description: "Tambah ke galeri",
  },
];

function formatActionLabel(action: string): string {
  const labels: Record<string, string> = {
    created: "Membuat",
    updated: "Mengupdate",
    published: "Mempublikasi",
    unpublished: "Unpublish",
    deleted: "Menghapus",
  };
  return labels[action] || action;
}

function formatEntityType(entityType: string): string {
  const types: Record<string, string> = {
    article: "artikel",
    destination: "destinasi",
    package: "paket",
    gallery: "galeri",
    category: "kategori",
  };
  return types[entityType] || entityType;
}

function getEntityLink(
  entityType: string,
  entityId: string
): string {
  switch (entityType) {
    case "article":
      return `/admin/articles/${entityId}/edit`;
    case "destination":
      return `/admin/destinations/${entityId}/edit`;
    case "package":
      return `/admin/packages/${entityId}/edit`;
    case "gallery":
      return `/admin/gallery`;
    default:
      return "#";
  }
}

function DashboardSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8">
        <Skeleton className="h-8 w-32 mb-2" />
        <Skeleton className="h-4 w-64" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-10 w-10 rounded-lg" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-3 p-4 rounded-lg border border-border">
                    <Skeleton className="h-10 w-10 rounded-lg" />
                    <div className="flex-1 space-y-1">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-36" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Skeleton className="w-2 h-2 rounded-full mt-2" />
                    <div className="flex-1 space-y-1">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const statsData = stats
    ? [
        {
          key: "articles",
          label: "Total Artikel",
          value: stats.articles.total.toString(),
          change: `${stats.articles.published} terpublikasi`,
          href: "/admin/articles",
        },
        {
          key: "destinations",
          label: "Destinasi",
          value: stats.destinations.total.toString(),
          change: `${stats.destinations.published} terpublikasi`,
          href: "/admin/destinations",
        },
        {
          key: "packages",
          label: "Paket Wisata",
          value: stats.packages.total.toString(),
          change: `${stats.packages.published} terpublikasi`,
          href: "/admin/packages",
        },
        {
          key: "gallery",
          label: "Item Galeri",
          value: stats.gallery.total.toString(),
          change: `${stats.categories.total} kategori`,
          href: "/admin/gallery",
        },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Selamat datang kembali! Berikut yang sedang terjadi dengan konten Anda.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statsData.map((stat) => {
          const Icon = statIcons[stat.key as keyof typeof statIcons].icon;
          const colors = statIcons[stat.key as keyof typeof statIcons];
          return (
            <Link key={stat.key} href={stat.href}>
              <Card className="group hover:shadow-md transition-all cursor-pointer">
                <CardContent className="px-5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground mb-1">
                        {stat.label}
                      </p>
                      <p className="text-2xl font-bold text-foreground">
                        {stat.value}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stat.change}
                      </p>
                    </div>
                    <div
                      className={`p-2 rounded-lg ${colors.bgColor} ${colors.color}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Aksi Cepat</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-3">
                {quickActions.map((action) => (
                  <Link key={action.href} href={action.href}>
                    <div className="flex items-center gap-3 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer">
                      <div
                        className={`p-2 rounded-lg ${action.iconBg} ${action.iconColor}`}
                      >
                        <action.icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-foreground">
                          {action.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {action.description}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Aktivitas Terbaru</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {!stats || stats.recentActivity.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Belum ada aktivitas
                  </p>
                ) : (
                  stats.recentActivity.map((activity) => (
                    <Link
                      key={activity.id}
                      href={getEntityLink(activity.entityType, activity.id)}
                    >
                      <div className="flex items-start gap-3 group cursor-pointer">
                        <div className="w-2 h-2 mt-2 rounded-full bg-primary flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-foreground">
                            <span className="font-medium">
                              {formatActionLabel(activity.action)}
                            </span>{" "}
                            <span className="text-muted-foreground">
                              {formatEntityType(activity.entityType)} : {activity.entityName}
                            </span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(activity.createdAt), {
                              addSuffix: true,
                              locale: id,
                            })}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
