"use client";

import { useState, useEffect } from "react";
import { useSchedules, useCreateSchedule, useUpdateSchedule, useDeleteSchedule } from "@/hooks/use-schedule";
import { usePackages } from "@/hooks/use-package";
import { TripCalendar, type ScheduleDate } from "@/components/calendar";
import type { SchedulesFilters } from "@/services/schedule.service";
import {
  Plus,
  Search,
  Calendar as CalendarIcon,
  MoreVertical,
  Pencil,
  Trash2,
  Filter,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type StatusFilter = "all" | "AVAILABLE" | "FULL";
type PackageFilter = "all" | string;

export default function SchedulesListPage() {
  const [filters, setFilters] = useState<SchedulesFilters>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPackage, setSelectedPackage] = useState<PackageFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [selectedDateSchedules, setSelectedDateSchedules] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  // Initialize current month on client side only to avoid hydration mismatch
  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [editingSchedule, setEditingSchedule] = useState<any>(null);
  const [formData, setFormData] = useState({
    packageId: "",
    date: "",
    endDate: "", // New field for date range
    isDateRange: false, // Toggle for single date vs range
    status: "AVAILABLE" as "AVAILABLE" | "FULL",
    hasSeat: true,
    notes: "",
  });

  // Delete mutation
  const deleteMutation = useDeleteSchedule();
  const createMutation = useCreateSchedule();
  const updateMutation = useUpdateSchedule();
  const [deleteSchedule, setDeleteSchedule] = useState<{ id: string; title: string } | null>(null);

  // Fetch schedules with filters
  const { data: schedules, isLoading } = useSchedules(
    Object.keys(filters).length > 0 ? filters : undefined
  );

  // Fetch packages
  const { data: packages } = usePackages({ published: true });

  // Update filters
  useEffect(() => {
    const newFilters: SchedulesFilters = {};

    if (selectedPackage !== "all") {
      newFilters.packageId = selectedPackage;
    }

    if (statusFilter !== "all") {
      newFilters.status = statusFilter;
    }

    // Always include month and year for calendar
    newFilters.month = currentMonth.getMonth() + 1;
    newFilters.year = currentMonth.getFullYear();

    setFilters(newFilters);
  }, [selectedPackage, statusFilter, currentMonth]);

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleDelete = () => {
    if (deleteSchedule) {
      deleteMutation.mutate(deleteSchedule.id);
      setDeleteSchedule(null);
    }
  };

  const openCreateDialog = () => {
    setEditingSchedule(null);
    setFormData({
      packageId: "",
      date: "",
      endDate: "",
      isDateRange: false,
      status: "AVAILABLE",
      hasSeat: true,
      notes: "",
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (schedule: any) => {
    setEditingSchedule(schedule);
    setFormData({
      packageId: schedule.packageId,
      date: new Date(schedule.date).toISOString().split('T')[0],
      endDate: "",
      isDateRange: false,
      status: schedule.status,
      hasSeat: schedule.hasSeat,
      notes: schedule.notes || "",
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.packageId || !formData.date) {
      toast.error("Pilih paket dan tanggal");
      return;
    }

    if (editingSchedule) {
      updateMutation.mutate({
        id: editingSchedule.id,
        data: formData,
      });
    } else {
      // Handle date range creation
      if (formData.isDateRange && formData.endDate) {
        const startDate = new Date(formData.date);
        const endDate = new Date(formData.endDate);

        if (endDate < startDate) {
          toast.error("Tanggal akhir tidak boleh lebih kecil dari tanggal awal");
          return;
        }

        // Create schedules for each date in range
        const dates: string[] = [];
        const currentDate = new Date(startDate);

        while (currentDate <= endDate) {
          dates.push(currentDate.toISOString().split('T')[0]);
          currentDate.setDate(currentDate.getDate() + 1);
        }

        // Create all schedules
        dates.forEach((date) => {
          createMutation.mutate({
            ...formData,
            date,
          });
        });

        toast.success(`Berhasil membuat ${dates.length} jadwal`);
      } else {
        // Single date creation
        createMutation.mutate(formData);
      }
    }
    setIsDialogOpen(false);
  };

  const handleDateClick = (date: Date) => {
    const clickedDateSchedules = schedules?.filter((s) => {
      const scheduleDate = new Date(s.date);
      return (
        scheduleDate.getDate() === date.getDate() &&
        scheduleDate.getMonth() === date.getMonth() &&
        scheduleDate.getFullYear() === date.getFullYear()
      );
    }) || [];

    setSelectedDateSchedules(clickedDateSchedules);
    setSelectedDate(date);
    setIsDetailDialogOpen(true);
  };

  // Convert schedules to ScheduleDate format for calendar
  const scheduleDates: ScheduleDate[] = schedules?.map((schedule) => ({
    date: new Date(schedule.date),
    status: schedule.status,
    hasSeat: schedule.hasSeat,
    packageTitle: schedule.package.title,
    notes: schedule.notes || undefined,
  })) || [];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Jadwal Trip</h1>
          <p className="text-sm text-muted-foreground">
            {schedules?.length || 0} {schedules?.length === 1 ? "jadwal" : "jadwal"} total
          </p>
        </div>
        <Button onClick={openCreateDialog} className="gap-2">
          <Plus className="w-4 h-4" />
          Jadwal Baru
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Package Dropdown */}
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

        {/* Status Dropdown */}
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
          <SelectTrigger className="min-w-[140px]">
            <SelectValue placeholder="Semua Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="AVAILABLE">Tersedia</SelectItem>
            <SelectItem value="FULL">Penuh</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Calendar View */}
      {isLoading ? (
        <Skeleton className="w-full h-[600px] rounded-xl" />
      ) : (
        <TripCalendar
          schedules={scheduleDates}
          currentMonth={currentMonth}
          onMonthChange={setCurrentMonth}
          onDateClick={handleDateClick}
        />
      )}

      {/* Quick Info */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tersedia</p>
              <p className="text-lg font-semibold text-foreground">
                {schedules?.filter(s => s.status === "AVAILABLE").length || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
              <XCircle className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Penuh</p>
              <p className="text-lg font-semibold text-foreground">
                {schedules?.filter(s => s.status === "FULL").length || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <CalendarIcon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Jadwal</p>
              <p className="text-lg font-semibold text-foreground">
                {schedules?.length || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteSchedule} onOpenChange={(open) => !open && setDeleteSchedule(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Jadwal?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus jadwal "{deleteSchedule?.title}"? Tindakan ini tidak
              dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Date Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedDate?.toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </DialogTitle>
            <DialogDescription>
              {selectedDateSchedules.length} jadwal pada tanggal ini
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4">
            {selectedDateSchedules.length === 0 ? (
              <div className="text-center py-8">
                <CalendarIcon className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">
                  Tidak ada jadwal pada tanggal ini
                </p>
                <Button
                  onClick={() => {
                    setIsDetailDialogOpen(false);
                    setFormData({
                      ...formData,
                      date: selectedDate?.toISOString().split('T')[0] || "",
                    });
                    setIsDialogOpen(true);
                  }}
                  className="mt-4 gap-2"
                  size="sm"
                >
                  <Plus className="w-4 h-4" />
                  Buat Jadwal
                </Button>
              </div>
            ) : (
              selectedDateSchedules.map((schedule) => (
                <div
                  key={schedule.id}
                  className="bg-muted/30 rounded-lg p-3 border border-border"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-foreground mb-1">
                        {schedule.package.title}
                      </h4>
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                            schedule.status === "AVAILABLE"
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "bg-red-500/10 text-red-600 dark:text-red-400"
                          }`}
                        >
                          {schedule.status === "AVAILABLE" ? "Tersedia" : "Penuh"}
                        </span>
                        {schedule.hasSeat ? (
                          <span className="flex items-center gap-1 text-xs text-emerald-500">
                            <CheckCircle2 className="w-3 h-3" />
                            Ada Seat
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs text-red-500">
                            <XCircle className="w-3 h-3" />
                            Habis
                          </span>
                        )}
                      </div>
                      {schedule.notes && (
                        <p className="text-xs text-muted-foreground italic">
                          "{schedule.notes}"
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        onClick={() => {
                          setIsDetailDialogOpen(false);
                          openEditDialog(schedule);
                        }}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive"
                        onClick={() => {
                          setIsDetailDialogOpen(false);
                          setDeleteSchedule({
                            id: schedule.id,
                            title: `${schedule.package.title} - ${formatDate(schedule.date)}`,
                          });
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
            {selectedDateSchedules.length > 0 && (
              <Button
                onClick={() => {
                  setIsDetailDialogOpen(false);
                  setFormData({
                    ...formData,
                    date: selectedDate?.toISOString().split('T')[0] || "",
                  });
                  setIsDialogOpen(true);
                }}
                className="w-full gap-2"
                variant="outline"
              >
                <Plus className="w-4 h-4" />
                Tambah Jadwal di Tanggal Ini
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingSchedule ? "Edit Jadwal" : "Jadwal Baru"}</DialogTitle>
            <DialogDescription>
              {editingSchedule
                ? "Perbarui informasi jadwal trip"
                : "Tambahkan jadwal trip baru. Gunakan opsi rentang tanggal untuk membuat banyak jadwal sekaligus."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="package">Paket Wisata</Label>
              <Select
                value={formData.packageId}
                onValueChange={(value) => setFormData({ ...formData, packageId: value })}
                disabled={!!editingSchedule}
              >
                <SelectTrigger id="package">
                  <SelectValue placeholder="Pilih paket" />
                </SelectTrigger>
                <SelectContent>
                  {packages?.map((pkg) => (
                    <SelectItem key={pkg.id} value={pkg.id}>
                      {pkg.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Tanggal</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                min={new Date().toISOString().split('T')[0]}
                disabled={!!editingSchedule}
              />
            </div>

            {/* Date Range Toggle - Only for create mode */}
            {!editingSchedule && (
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isDateRange"
                  checked={formData.isDateRange}
                  onChange={(e) => setFormData({ ...formData, isDateRange: e.target.checked })}
                  className="w-4 h-4 rounded border-border"
                />
                <Label htmlFor="isDateRange" className="cursor-pointer">
                  Buat jadwal untuk rentang tanggal
                </Label>
              </div>
            )}

            {/* End Date - Only show when isDateRange is true and not editing */}
            {!editingSchedule && formData.isDateRange && (
              <div className="space-y-2">
                <Label htmlFor="endDate">Tanggal Akhir</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  min={formData.date || new Date().toISOString().split('T')[0]}
                />
                <p className="text-xs text-muted-foreground">
                  Jadwal akan dibuat untuk setiap tanggal dari {formData.date || "..."} sampai {formData.endDate || "..."}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: "AVAILABLE" | "FULL") =>
                  setFormData({ ...formData, status: value })
                }
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AVAILABLE">Tersedia</SelectItem>
                  <SelectItem value="FULL">Penuh</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="hasSeat"
                checked={formData.hasSeat}
                onChange={(e) => setFormData({ ...formData, hasSeat: e.target.checked })}
                className="w-4 h-4 rounded border-border"
              />
              <Label htmlFor="hasSeat" className="cursor-pointer">
                Masih ada seat tersedia
              </Label>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Catatan (opsional)</Label>
              <Input
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Contoh: Meeting point jam 22:00"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleSubmit}>
              {editingSchedule ? "Simpan" : formData.isDateRange ? "Buat Jadwal Berulang" : "Buat Jadwal"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
