import { isAxiosError } from "axios";

/** Map API error payloads to user-safe strings (no stack traces). */
export function messageFromApiError(error: unknown, fallback: string): string {
  if (!isAxiosError(error)) {
    return fallback;
  }
  const data = error.response?.data;
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    if (typeof record.error === "string" && record.error.trim()) {
      return record.error;
    }
    if (typeof record.detail === "string" && record.detail.trim()) {
      return record.detail;
    }
  }
  if (error.response?.status === 403) {
    return "You do not have permission to perform this action.";
  }
  if (error.response?.status === 401) {
    return "Your session has expired. Please sign in again.";
  }
  if (error.response && !data) {
    return "The server returned an unexpected response. Try again.";
  }
  if (!error.response) {
    return "Could not reach the server. Check your connection and try again.";
  }
  return fallback;
}