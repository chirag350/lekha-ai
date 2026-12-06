import { addDays } from "@/gst/period";

/** Reminder stage for an open task today: a week before, the day before, and once when overdue (only recent ones). */
export function reminderStage(due: string, today: string): "d7" | "d1" | "overdue" | null {
  if (due < today) return due >= addDays(today, -3) ? "overdue" : null;
  if (due <= addDays(today, 1)) return "d1";
  if (due <= addDays(today, 7)) return "d7";
  return null;
}
