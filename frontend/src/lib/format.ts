import type { ApplicationStatus, Priority } from "@/types";

export function statusBadgeVariant(
  status: ApplicationStatus
): "default" | "secondary" | "success" | "warning" | "danger" | "info" | "outline" {
  switch (status) {
    case "Offer":
      return "success";
    case "Rejected":
    case "Ghosted":
    case "Withdrawn":
      return "danger";
    case "Interview":
    case "Final Round":
    case "HR":
      return "info";
    case "OA":
    case "Applied":
      return "warning";
    case "Wishlist":
    case "Preparing":
      return "secondary";
    default:
      return "outline";
  }
}

export function priorityBadgeVariant(
  priority: Priority
): "secondary" | "warning" | "danger" {
  if (priority === "High") return "danger";
  if (priority === "Medium") return "warning";
  return "secondary";
}

export function formatDate(value?: string | Date | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateInput(value?: string | Date | null) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
