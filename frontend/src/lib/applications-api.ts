import { api } from "@/lib/api";
import type {
  AnalyticsData,
  Application,
  DashboardData,
  DocumentFile,
  Interview,
  PaginatedApplications,
  Reminder,
  Activity,
} from "@/types";

export async function fetchDashboard() {
  const { data } = await api.get<{ success: boolean; data: DashboardData }>(
    "/dashboard"
  );
  return data.data;
}

export async function fetchAnalytics() {
  const { data } = await api.get<{ success: boolean; data: AnalyticsData }>(
    "/analytics"
  );
  return data.data;
}

export async function fetchApplications(params: Record<string, string | number | undefined>) {
  const { data } = await api.get<{
    success: boolean;
    data: PaginatedApplications;
  }>("/applications", { params });
  return data.data;
}

export async function fetchApplication(id: string) {
  const { data } = await api.get<{ success: boolean; data: Application }>(
    `/applications/${id}`
  );
  return data.data;
}

export async function createApplication(payload: Partial<Application>) {
  const { data } = await api.post<{ success: boolean; data: Application }>(
    "/applications",
    payload
  );
  return data.data;
}

export async function updateApplication(
  id: string,
  payload: Partial<Application>
) {
  const { data } = await api.patch<{ success: boolean; data: Application }>(
    `/applications/${id}`,
    payload
  );
  return data.data;
}

export async function deleteApplication(id: string) {
  const { data } = await api.delete(`/applications/${id}`);
  return data.data;
}

export async function addNote(id: string, content: string) {
  const { data } = await api.post(`/applications/${id}/notes`, { content });
  return data.data;
}

export async function updateNote(id: string, noteId: string, content: string) {
  const { data } = await api.patch(`/applications/${id}/notes/${noteId}`, {
    content,
  });
  return data.data;
}

export async function deleteNote(id: string, noteId: string) {
  const { data } = await api.delete(`/applications/${id}/notes/${noteId}`);
  return data.data;
}

export async function createInterview(
  id: string,
  payload: Partial<Interview>
) {
  const { data } = await api.post<{ success: boolean; data: Interview }>(
    `/applications/${id}/interviews`,
    payload
  );
  return data.data;
}

export async function updateInterview(
  id: string,
  interviewId: string,
  payload: Partial<Interview>
) {
  const { data } = await api.patch<{ success: boolean; data: Interview }>(
    `/applications/${id}/interviews/${interviewId}`,
    payload
  );
  return data.data;
}

export async function deleteInterview(id: string, interviewId: string) {
  const { data } = await api.delete(
    `/applications/${id}/interviews/${interviewId}`
  );
  return data.data;
}

export async function upsertReminder(
  id: string,
  payload: Partial<Reminder>
) {
  const { data } = await api.put<{ success: boolean; data: Reminder }>(
    `/applications/${id}/reminder`,
    payload
  );
  return data.data;
}

export async function uploadDocument(
  id: string,
  file: File,
  type: string
) {
  const form = new FormData();
  form.append("file", file);
  form.append("type", type);
  const { data } = await api.post<{ success: boolean; data: DocumentFile }>(
    `/applications/${id}/documents`,
    form,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data.data;
}

export async function deleteDocument(id: string, docId: string) {
  const { data } = await api.delete(`/applications/${id}/documents/${docId}`);
  return data.data;
}

export async function fetchActivities(id: string) {
  const { data } = await api.get<{ success: boolean; data: Activity[] }>(
    `/applications/${id}/activities`
  );
  return data.data;
}

export function documentDownloadUrl(applicationId: string, docId: string) {
  const base = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
  return `${base}/applications/${applicationId}/documents/${docId}/download`;
}
