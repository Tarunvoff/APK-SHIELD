import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number, decimals = 2) {
  if (!bytes) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function formatDate(dateString?: string) {
  if (!dateString) return "—";
  try {
    return new Date(dateString).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return dateString;
  }
}

export function getRiskColor(score: number) {
  if (score >= 80) return "text-destructive border-destructive/20 bg-destructive/10";
  if (score >= 60) return "text-orange-500 border-orange-500/20 bg-orange-500/10";
  if (score >= 35) return "text-yellow-500 border-yellow-500/20 bg-yellow-500/10";
  return "text-green-500 border-green-500/20 bg-green-500/10";
}

export function getSeverityColor(severity: string) {
  switch (severity.toUpperCase()) {
    case "CRITICAL":
      return "text-red-500 border-red-500/20 bg-red-500/10";
    case "HIGH":
      return "text-orange-500 border-orange-500/20 bg-orange-500/10";
    case "MEDIUM":
      return "text-yellow-500 border-yellow-500/20 bg-yellow-500/10";
    case "LOW":
      return "text-green-500 border-green-500/20 bg-green-500/10";
    default:
      return "text-zinc-500 border-zinc-500/20 bg-zinc-500/10";
  }
}
