import { type ClassValue, clsx } from "clsx";

import { type ResumeInput, type ResumeRecord } from "@/types/resume";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function cloneResume<T extends ResumeInput | ResumeRecord>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
