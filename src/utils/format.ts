/** 125000 -> "₹1,25,000" */
export function formatRupees(amount: number): string {
  const digits = String(Math.round(amount));
  const last3 = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ',');
  return `₹${rest ? `${rest},` : ''}${last3}`;
}

export function formatMinutesAgo(minutes: number): string {
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${Math.floor(minutes)} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  return formatDaysAgo(Math.floor(hours / 24));
}

export function formatDaysAgo(days: number): string {
  if (days <= 0) return 'today';
  return days === 1 ? '1 day ago' : `${days} days ago`;
}

export const minutesSince = (iso: string) => (Date.now() - new Date(iso).getTime()) / 60000;

/** Accepts 98320 12345, 098320 12345 or +91 98320 12345. Returns +91XXXXXXXXXX, or null if invalid. */
export function normalisePhone(input: string): string | null {
  const digits = input.replace(/\D/g, '');
  const match = digits.match(/^(?:0|91)?([6-9]\d{9})$/);
  return match ? `+91${match[1]}` : null;
}
