const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type UserRole = "passenger" | "operator" | "admin";
export type UserStatus = "active" | "blocked";

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  status: UserStatus;
  createdAt: string;
}

export interface JwtExchangeResponse {
  token: string;
  user: ApiUser;
}

export interface ProtectedTestResponse {
  ok: boolean;
  message: string;
  user: ApiUser;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status
    );
  }

  return payload as T;
}

/**
 * Exchange the current Better Auth session (browser cookie or explicit token)
 * for an Express API JWT + authoritative user role/status.
 */
export async function exchangeSessionForJwt(
  sessionToken?: string
): Promise<JwtExchangeResponse> {
  return apiFetch<JwtExchangeResponse>("/api/auth/jwt", {
    method: "POST",
    body: JSON.stringify(sessionToken ? { sessionToken } : {}),
  });
}

export async function fetchCurrentUser(token: string): Promise<{ user: ApiUser }> {
  return apiFetch<{ user: ApiUser }>("/api/auth/me", {
    method: "GET",
    token,
  });
}

export async function testProtectedRoute(
  token?: string | null
): Promise<ProtectedTestResponse> {
  return apiFetch<ProtectedTestResponse>("/api/auth/protected", {
    method: "GET",
    token,
  });
}
