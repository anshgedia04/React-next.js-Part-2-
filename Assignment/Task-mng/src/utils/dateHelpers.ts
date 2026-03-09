import { format, formatDistanceToNow, isAfter, isBefore, parseISO } from 'date-fns';
import { Timestamp } from 'firebase/firestore';

export function formatDate(date: Date | Timestamp | string): string {
  const dateObj = toDate(date);
  return format(dateObj, 'MMM d, yyyy');
}

export function formatDateTime(date: Date | Timestamp | string): string {
  const dateObj = toDate(date);
  return format(dateObj, 'MMM d, yyyy h:mm a');
}

export function formatRelativeTime(date: Date | Timestamp | string): string {
  const dateObj = toDate(date);
  return formatDistanceToNow(dateObj, { addSuffix: true });
}

export function toDate(date: Date | Timestamp | string): Date {
  if (date instanceof Date) {
    return date;
  }
  if (date instanceof Timestamp || (date && typeof date === 'object' && 'toDate' in date)) {
    return (date as Timestamp).toDate();
  }
  if (typeof date === 'string') {
    return parseISO(date);
  }
  return new Date();
}

export function isOverdue(date: Date | Timestamp | string): boolean {
  const dateObj = toDate(date);
  return isBefore(dateObj, new Date());
}

export function isFutureDate(date: Date | Timestamp | string): boolean {
  const dateObj = toDate(date);
  return isAfter(dateObj, new Date());
}
