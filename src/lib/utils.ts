import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Always formats numbers with dot as thousands separator (e.g. 1.000.000) */
export function fmt(value: number): string {
  return value.toLocaleString('es-CO');
}
