import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const ease = [0.22, 1, 0.36, 1] as const;
export const inView = { once: true, margin: '0px 0px -12% 0px' } as const;
export const EMAIL = 'hello@anjalgajurel.com';
