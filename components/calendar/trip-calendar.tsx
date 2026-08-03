"use client";

import { useState, useMemo, useEffect } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export type ScheduleStatus = "AVAILABLE" | "FULL";

export interface ScheduleDate {
  date: Date;
  status: ScheduleStatus;
  hasSeat: boolean;
  packageTitle?: string;
  notes?: string;
}

interface TripCalendarProps {
  schedules: ScheduleDate[];
  currentMonth?: Date;
  onMonthChange?: (date: Date) => void;
  onDateClick?: (date: Date) => void;
  minDate?: Date;
  maxDate?: Date;
}

export function TripCalendar({
  schedules,
  currentMonth: initialMonth = new Date(),
  onMonthChange,
  onDateClick,
  minDate,
  maxDate,
}: TripCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(initialMonth);
  const [notesPage, setNotesPage] = useState(0);

  const NOTES_PER_PAGE = 5;

  const availableNotes = useMemo(
    () => schedules.filter((s) => s.status === "AVAILABLE" && s.notes && s.notes.trim() !== ""),
    [schedules]
  );

  const totalPages = Math.ceil(availableNotes.length / NOTES_PER_PAGE);
  const currentNotes = useMemo(
    () => availableNotes.slice(notesPage * NOTES_PER_PAGE, (notesPage + 1) * NOTES_PER_PAGE),
    [availableNotes, notesPage]
  );

  // Reset notes page when availableNotes changes (e.g., month change)
  useEffect(() => {
    setNotesPage(0);
  }, [schedules]);

  const monthNames = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];

  const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

  const goToPreviousMonth = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() - 1);

    // Check minDate
    if (minDate && newMonth < new Date(minDate.getFullYear(), minDate.getMonth(), 1)) {
      return;
    }

    setCurrentMonth(newMonth);
    onMonthChange?.(newMonth);
  };

  const goToNextMonth = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() + 1);

    // Check maxDate
    if (maxDate && newMonth > new Date(maxDate.getFullYear(), maxDate.getMonth(), 1)) {
      return;
    }

    setCurrentMonth(newMonth);
    onMonthChange?.(newMonth);
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: { date: number | null; fullDate: Date | null }[] = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push({ date: null, fullDate: null });
    }

    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: i,
        fullDate: new Date(year, month, i),
      });
    }

    return days;
  };

  const getScheduleForDate = (date: Date) => {
    return schedules.find((s) => {
      const scheduleDate = new Date(s.date);
      return (
        scheduleDate.getDate() === date.getDate() &&
        scheduleDate.getMonth() === date.getMonth() &&
        scheduleDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const isDateDisabled = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (minDate && date < minDate) return true;
    if (maxDate && date > maxDate) return true;
    return date < today;
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const days = getDaysInMonth(currentMonth);

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <Button
          variant="ghost"
          size="icon"
          onClick={goToPreviousMonth}
          disabled={
            minDate
              ? currentMonth <=
                new Date(minDate.getFullYear(), minDate.getMonth(), 1)
              : false
          }
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>

        <div className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">
            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </h3>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={goToNextMonth}
          disabled={
            maxDate
              ? currentMonth >= new Date(maxDate.getFullYear(), maxDate.getMonth(), 1)
              : false
          }
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>

      {/* Day Names */}
      <div className="grid grid-cols-7 border-b border-border">
        {dayNames.map((day) => (
          <div
            key={day}
            className="py-2 text-center text-xs font-medium text-muted-foreground"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-px bg-border">
        {days.map((day, index) => {
          const schedule = day.fullDate ? getScheduleForDate(day.fullDate) : null;
          const disabled = day.fullDate ? isDateDisabled(day.fullDate) : true;
          const today = day.fullDate ? isToday(day.fullDate) : false;

          return (
            <button
              key={index}
              disabled={disabled || !day.fullDate}
              onClick={() => day.fullDate && onDateClick?.(day.fullDate!)}
              className={`
                relative h-16 p-1 transition-all
                ${!day.fullDate ? "bg-background" : ""}
                ${disabled && day.fullDate ? "bg-muted/30 cursor-not-allowed" : ""}
                ${!disabled && day.fullDate ? "bg-background hover:bg-muted/50 cursor-pointer" : ""}
                ${today ? "ring-2 ring-inset ring-primary" : ""}
              `}
            >
              {day.fullDate && (
                <div className="flex flex-col items-center justify-center h-full gap-1">
                  <span
                    className={`
                      text-sm font-medium
                      ${today ? "text-primary" : "text-foreground"}
                      ${disabled ? "text-muted-foreground/50" : ""}
                    `}
                  >
                    {day.date}
                  </span>

                  {schedule && (
                    <div className="flex flex-col items-center gap-0.5">
                      <span
                        className={`
                          text-[8px] px-1 py-0.5 rounded-full font-medium leading-tight flex items-center gap-1
                          ${
                            schedule.status === "AVAILABLE"
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "bg-red-500/10 text-red-600 dark:text-red-400"
                          }
                        `}
                      >
                        {schedule.status === "AVAILABLE" ? (
                          <>
                            <Check className="w-2.5 h-2.5" strokeWidth={3} />
                            <span>Tersedia</span>
                          </>
                        ) : (
                          <>
                            <X className="w-2.5 h-2.5" strokeWidth={3} />
                            <span>Penuh</span>
                          </>
                        )}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 p-4 border-t border-border text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
          <span className="text-muted-foreground">Tersedia</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-muted-foreground">Penuh</span>
        </div>
      </div>

      {/* Notes Section - Show AVAILABLE schedules with notes */}
      {availableNotes.length > 0 && (
        <div className="border-t border-border p-4 bg-muted/20">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-semibold text-foreground flex items-center gap-2">
              <CalendarIcon className="w-3 h-3 text-emerald-500" />
              Catatan Jadwal Tersedia
            </h4>
            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-6 h-6"
                  onClick={() => setNotesPage((p) => Math.max(0, p - 1))}
                  disabled={notesPage === 0}
                >
                  <ChevronLeft className="w-3 h-3" />
                </Button>
                <span className="text-xs text-muted-foreground min-w-[40px] text-center">
                  {notesPage + 1} / {totalPages}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-6 h-6"
                  onClick={() => setNotesPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={notesPage === totalPages - 1}
                >
                  <ChevronRight className="w-3 h-3" />
                </Button>
              </div>
            )}
          </div>
          <div className="space-y-2 relative min-h-[60px]">
            {currentNotes.map((schedule) => (
              <div
                key={`${schedule.date.getTime()}-${schedule.packageTitle}`}
                className="flex items-start gap-2 text-xs bg-background rounded-lg p-2 border border-border animate-in fade-in slide-in-from-left-2 duration-300"
              >
                <span className="text-muted-foreground shrink-0">
                  {schedule.date.toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                </span>
                <span className="text-muted-foreground">•</span>
                <span className="text-foreground flex-1 line-clamp-2">{schedule.notes}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
