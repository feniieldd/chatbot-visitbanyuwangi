"use client";

import { useState, useEffect, useMemo } from "react";
import { useSchedules } from "@/hooks/use-schedule";
import { usePackages } from "@/hooks/use-package";
import { TripCalendar, type ScheduleDate } from "@/components/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, Filter, Package as PackageIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";
import Header from "@/app/_components/Header";
import Footer from "@/app/_components/Footer";

export default function CalendarPage() {
  const [selectedPackage, setSelectedPackage] = useState<string>("all");
  // Initialize current month on client side only to avoid hydration mismatch
  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);

  const { data: schedules, isLoading } = useSchedules({
    month: currentMonth.getMonth() + 1,
    year: currentMonth.getFullYear(),
  });

  const { data: packages } = usePackages({ published: true });

  // Filter schedules
  const filteredSchedules = schedules?.filter((schedule) => {
    if (selectedPackage !== "all" && schedule.packageId !== selectedPackage) {
      return false;
    }
    if (showAvailableOnly && schedule.status !== "AVAILABLE") {
      return false;
    }
    return true;
  });

  // Convert to ScheduleDate format
  const scheduleDates: ScheduleDate[] = filteredSchedules?.map((schedule) => ({
    date: new Date(schedule.date),
    status: schedule.status,
    hasSeat: schedule.hasSeat,
    packageTitle: schedule.package.title,
    notes: schedule.notes || undefined,
  })) || [];

  // Group schedules by package
  const groupedSchedules = filteredSchedules?.reduce((acc, schedule) => {
    if (!acc[schedule.packageId]) {
      acc[schedule.packageId] = {
        package: schedule.package,
        schedules: [],
      };
    }
    acc[schedule.packageId].schedules.push(schedule);
    return acc;
  }, {} as Record<string, { package: any; schedules: any[] }>) || {};

  // Filter only packages with FULL schedules
  const packagesWithFullSchedules = Object.fromEntries(
    Object.entries(groupedSchedules).filter(([_, data]) =>
      data.schedules.some((s: any) => s.status === "FULL")
    )
  );

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <>
      <Header />
      <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary to-emerald-700 text-white pt-32 pb-12 md:pt-40 md:pb-24">
        <div className="absolute inset-0 bg-grid-slate-800 opacity-20" />
        <div className="section-container relative">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
              <Calendar className="w-6 h-6 md:w-8 md:h-8" />
              <span className="text-emerald-200 text-sm md:text-base font-medium">Kalender Perjalanan</span>
            </div>
            <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-3 md:mb-4">
              Jadwal Trip Banyuwangi
            </h1>
            <p className="text-sm md:text-lg text-emerald-100">
              Cek ketersediaan jadwal trip dan rencanakan perjalanan Anda ke destinasi
              terbaik di Banyuwangi
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="section-container">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-4 mb-8">
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">Filter:</span>
            </div>

            <Select value={selectedPackage} onValueChange={setSelectedPackage}>
              <SelectTrigger className="min-w-[200px]">
                <SelectValue placeholder="Semua Paket" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Paket</SelectItem>
                {packages?.map((pkg) => (
                  <SelectItem key={pkg.id} value={pkg.id}>
                    {pkg.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showAvailableOnly}
                onChange={(e) => setShowAvailableOnly(e.target.checked)}
                className="w-4 h-4 rounded border-border"
              />
              <span className="text-sm text-muted-foreground">Hanya Tersedia</span>
            </label>
          </div>

          {/* Calendar */}
          <div className="mb-12">
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-6">
              {selectedPackage === "all"
                ? "Kalender Semua Paket"
                : packages?.find((p) => p.id === selectedPackage)?.title || "Kalender Paket"}
            </h2>

            {isLoading ? (
              <Skeleton className="w-full h-[500px] rounded-xl" />
            ) : (
              <TripCalendar
                schedules={scheduleDates}
                currentMonth={currentMonth}
                onMonthChange={setCurrentMonth}
                minDate={new Date()}
              />
            )}
          </div>

          {/* Schedule List by Package */}
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-6">
              Daftar Jadwal Penuh {currentMonth.toLocaleDateString("id-ID", { month: "long", year: "numeric" })}
            </h2>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-48 rounded-xl" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.values(packagesWithFullSchedules).length === 0 ? (
                  <div className="col-span-full text-center py-16">
                    <Calendar className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      Tidak ada jadwal penuh
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Semua jadwal masih tersedia untuk bulan ini
                    </p>
                  </div>
                ) : (
                  Object.values(packagesWithFullSchedules).map(({ package: pkg, schedules: pkgSchedules }) => (
                    <PackageScheduleCard
                      key={pkg.id}
                      package={pkg}
                      schedules={pkgSchedules}
                      formatDate={formatDate}
                    />
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </section>
      </div>
      <Footer />
    </>
  );
}

function PackageScheduleCard({
  package: pkg,
  schedules,
  formatDate,
}: {
  package: any;
  schedules: any[];
  formatDate: (date: string) => string;
}) {
  const [showAll, setShowAll] = useState(false);
  // Only show FULL schedules
  const fullSchedules = schedules.filter((s: any) => s.status === "FULL");
  const displaySchedules = showAll ? fullSchedules : fullSchedules.slice(0, 3);

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      {/* Package Image */}
      <div className="relative h-40 bg-muted">
        {pkg.imageUrl ? (
          <Image
            src={pkg.imageUrl}
            alt={pkg.title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <PackageIcon className="w-12 h-12 text-muted-foreground/30" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-foreground mb-3">{pkg.title}</h3>

        <div className="space-y-2">
          {displaySchedules.map((schedule: any) => (
            <div
              key={schedule.id}
              className="flex items-center justify-between p-2 rounded-lg bg-muted/30"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {formatDate(schedule.date)}
                </p>
                {schedule.notes && (
                  <p className="text-xs text-muted-foreground truncate">
                    "{schedule.notes}"
                  </p>
                )}
              </div>
              <span
                className={`
                  ml-2 px-2 py-1 text-xs font-medium rounded-full shrink-0
                  ${
                    schedule.status === "AVAILABLE"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "bg-red-500/10 text-red-600 dark:text-red-400"
                  }
                `}
              >
                {schedule.status === "AVAILABLE" ? "Tersedia" : "Penuh"}
              </span>
            </div>
          ))}
        </div>

        {fullSchedules.length > 3 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="w-full mt-3 text-sm text-primary hover:underline"
          >
            {showAll ? "Tampilkan Lebih Sedikit" : `Lihat ${fullSchedules.length - 3} Jadwal Lainnya`}
          </button>
        )}
      </div>
    </div>
  );
}
