import { api } from "@/lib/api";
import type { AuthUser } from "@/stores/auth-store";

interface AuthResponse {
  user: AuthUser;
  token: string;
}

export async function loginRequest(email: string, password: string) {
  const { data } = await api.post<{ success: boolean; data: AuthResponse }>(
    "/auth/login",
    { email, password }
  );
  return data.data;
}

export async function registerRequest(
  name: string,
  email: string,
  password: string
) {
  const { data } = await api.post<{ success: boolean; data: AuthResponse }>(
    "/auth/register",
    { name, email, password }
  );
  return data.data;
}

export async function fetchMe() {
  const { data } = await api.get<{ success: boolean; data: AuthUser }>(
    "/auth/me"
  );
  return data.data;
}
