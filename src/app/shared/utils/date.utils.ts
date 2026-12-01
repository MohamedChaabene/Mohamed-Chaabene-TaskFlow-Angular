const DAY_MS = 24 * 60 * 60 * 1000;

// Days between today and dueDate ('YYYY-MM-DD'). Negative = late. null = no valid date.
export function daysUntil(dueDate: string | null | undefined, today: Date): number | null {
  if (!dueDate) {
    return null;
  }
  const [year, month, day] = dueDate.split('-').map(Number);
  const due = new Date(year, month - 1, day);
  if (Number.isNaN(due.getTime())) {
    return null;
  }
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((due.getTime() - start.getTime()) / DAY_MS);
}