export const queryKeys = {
  dashboard: ["dashboard"] as const,
  analytics: ["analytics"] as const,
  applications: (params?: Record<string, unknown>) =>
    ["applications", params] as const,
  application: (id: string) => ["application", id] as const,
  reminders: (overdue?: boolean) => ["reminders", { overdue }] as const,
};
