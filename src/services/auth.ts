import { User } from "../types";
import { api, ensureCsrf } from "./api";

export async function login(username: string, password: string): Promise<User> {
  await ensureCsrf();
  const { data } = await api.post<User>("/api/auth/login/", { username, password });
  return data;
}

export async function logout(): Promise<void> {
  await api.post("/api/auth/logout/");
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<User>("/api/auth/me/");
  return data;
}