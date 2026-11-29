import { User, UserRole } from "../types";
import { api } from "./api";

export async function fetchUsers(): Promise<User[]> {
  const { data } = await api.get<User[]>("/api/admin/users/");
  return data;
}

export async function createUser(payload: {
  username: string;
  password: string;
  role: UserRole;
}): Promise<User> {
  const { data } = await api.post<User>("/api/admin/users/", payload);
  return data;
}

export async function updateUser(
  id: number,
  payload: Partial<{ role: UserRole; is_active: boolean }>
): Promise<User> {
  const { data } = await api.patch<User>(`/api/admin/users/${id}/`, payload);
  return data;
}

export async function resetPassword(id: number, password: string): Promise<void> {
  await api.post(`/api/admin/users/${id}/reset-password/`, { password });
}