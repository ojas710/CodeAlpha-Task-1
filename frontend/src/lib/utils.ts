import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

interface ApiErrorShape {
  response?: { data?: { message?: string } };
  message?: string;
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  const err = error as ApiErrorShape;
  return err?.response?.data?.message ?? err?.message ?? fallback;
}
