import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getSeverityColor(severity: string) {
  switch (severity?.toLowerCase()) {
    case "critical":
      return {
        bg: "bg-red-500/20",
        border: "border-red-500/40",
        text: "text-red-400",
        ring: "#ef4444",
        badge: "bg-red-500",
      };
    case "high":
      return {
        bg: "bg-orange-500/20",
        border: "border-orange-500/40",
        text: "text-orange-400",
        ring: "#f97316",
        badge: "bg-orange-500",
      };
    case "medium":
      return {
        bg: "bg-yellow-500/20",
        border: "border-yellow-500/40",
        text: "text-yellow-400",
        ring: "#eab308",
        badge: "bg-yellow-500",
      };
    case "low":
    default:
      return {
        bg: "bg-green-500/20",
        border: "border-green-500/40",
        text: "text-green-400",
        ring: "#22c55e",
        badge: "bg-green-500",
      };
  }
}
