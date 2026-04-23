import type { AdminReport, AuthResponse, Charity, CurrentUser, DashboardSummary, ManagedUser, Profile, Score, Winner } from "../types";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api";
const TOKEN_KEY = "golfplatform_token";

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  token?: string | null;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const contentType = response.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");

  if (!response.ok) {
    if (isJson) {
      const errorBody = await response.json().catch(() => null) as { message?: string } | null;
      if (errorBody?.message) {
        throw new Error(errorBody.message);
      }
    }

    const text = await response.text();
    throw new Error(text || `Request failed with ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  if (isJson) {
    return response.json() as Promise<T>;
  }

  return (await response.text()) as T;
}

export const tokenStore = {
  get(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
  set(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  },
  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
  }
};

export const api = {
  register(name: string, email: string, password: string) {
    return request<AuthResponse>("/auth/register", {
      method: "POST",
      body: { name, email, password }
    });
  },
  login(email: string, password: string) {
    return request<AuthResponse>("/auth/login", {
      method: "POST",
      body: { email, password }
    });
  },
  me(token: string) {
    return request<CurrentUser>("/auth/me", { token });
  },
  getSubscriptionStatus(token: string) {
    return request<boolean>("/subscriptions/status", { token });
  },
  getCurrentSubscription(token: string) {
    return request<{
      id: number;
      plan: "MONTHLY" | "YEARLY";
      status: "ACTIVE" | "INACTIVE" | "CANCELED" | "LAPSED";
      startDate: string;
      renewalDate?: string;
      cancelledAt?: string;
      amount: string;
      charityPercentage: string;
    } | null>("/subscriptions/current", { token });
  },
  activateSubscription(token: string, planType: "MONTHLY" | "YEARLY", amount: number, charityPercentage: number) {
    return request("/subscriptions/activate", {
      method: "POST",
      token,
      body: { planType, amount, charityPercentage }
    });
  },
  getScores(token: string) {
    return request<Score[]>("/scores", { token });
  },
  addScore(token: string, value: number, date: string) {
    return request<string>("/scores", { method: "POST", token, body: { value, date } });
  },
  updateScore(token: string, scoreId: number, value: number, date: string) {
    return request<Score>(`/scores/${scoreId}`, { method: "PUT", token, body: { value, date } });
  },
  deleteScore(token: string, scoreId: number) {
    return request<void>(`/scores/${scoreId}`, { method: "DELETE", token });
  },
  getCharities(token?: string, options?: { search?: string; featured?: boolean }) {
    const params = new URLSearchParams();
    if (options?.search) params.set("search", options.search);
    if (typeof options?.featured === "boolean") params.set("featured", String(options.featured));
    const query = params.toString();
    return request<Charity[]>(`/charities${query ? `?${query}` : ""}`, { token: token ?? null });
  },
  createCharity(token: string, charity: { name: string; description?: string; imageUrl?: string; upcomingEvents?: string; featured?: boolean }) {
    return request<Charity>("/charities/admin", { method: "POST", token, body: charity });
  },
  updateCharity(token: string, charityId: number, charity: { name: string; description?: string; imageUrl?: string; upcomingEvents?: string; featured?: boolean }) {
    return request<Charity>(`/charities/admin/${charityId}`, { method: "PUT", token, body: charity });
  },
  deleteCharity(token: string, charityId: number) {
    return request<void>(`/charities/admin/${charityId}`, { method: "DELETE", token });
  },
  selectCharity(token: string, charityId: number, percentage: number) {
    return request("/charities/select", { method: "POST", token, body: { charityId, percentage } });
  },
  getCharityPreference(token: string) {
    return request<{ charityId: number; charityName: string; percentage: string } | null>("/charities/preference", { token });
  },
  donateToCharity(token: string, charityId: number, amount: number, note?: string) {
    return request("/charities/donate", { method: "POST", token, body: { charityId, amount, note } });
  },
  getAdminReport(token: string) {
    return request<AdminReport>("/admin/reports", { token });
  },
  getAdminUsers(token: string) {
    return request<ManagedUser[]>("/admin/users", { token });
  },
  updateAdminUser(token: string, userId: number, payload: { name: string; email: string; role: "SUBSCRIBER" | "ADMIN"; active: boolean }) {
    return request<ManagedUser>(`/admin/users/${userId}`, { method: "PUT", token, body: payload });
  },
  getAdminUserScores(token: string, userId: number) {
    return request<Score[]>(`/admin/users/${userId}/scores`, { token });
  },
  updateAdminScore(token: string, scoreId: number, value: number, date: string) {
    return request<Score>(`/admin/scores/${scoreId}`, { method: "PUT", token, body: { value, date } });
  },
  deleteAdminScore(token: string, scoreId: number) {
    return request<void>(`/admin/scores/${scoreId}`, { method: "DELETE", token });
  },
  getAdminUserSubscription(token: string, userId: number) {
    return request<{ id: number; plan: "MONTHLY" | "YEARLY"; status: "ACTIVE" | "INACTIVE" | "CANCELED" | "LAPSED"; renewalDate?: string } | null>(
      `/admin/users/${userId}/subscription`,
      { token }
    );
  },
  cancelAdminUserSubscription(token: string, userId: number) {
    return request(`/admin/users/${userId}/subscription/cancel`, { method: "POST", token });
  },
  reactivateAdminUserSubscription(token: string, userId: number) {
    return request(`/admin/users/${userId}/subscription/reactivate`, { method: "POST", token });
  },
  simulateDraw(token: string, mode: "random" | "algorithmic") {
    return request<{ id: number }>(`/admin/draw/simulate/${mode}`, { method: "POST", token });
  },
  publishDraw(token: string, drawId: number) {
    return request(`/admin/draw/${drawId}/publish`, { method: "POST", token });
  },
  getWinners(token: string) {
    return request<Winner[]>("/winners/admin", { token });
  },
  verifyWinner(token: string, winnerId: number, verificationStatus: "PENDING" | "APPROVED" | "REJECTED", proofUrl?: string) {
    return request(`/winners/admin/${winnerId}/verify`, { method: "POST", token, body: { verificationStatus, proofUrl } });
  },
  getMyWinners(token: string) {
    return request<Winner[]>("/winners/me", { token });
  },
  submitWinnerProof(token: string, winnerId: number, proofUrl: string) {
    return request(`/winners/me/${winnerId}/proof`, { method: "POST", token, body: { proofUrl } });
  },
  markWinnerPaid(token: string, winnerId: number) {
    return request(`/winners/admin/${winnerId}/paid`, { method: "POST", token });
  },
  cancelSubscription(token: string) {
    return request("/subscriptions/cancel", { method: "POST", token });
  },
  reactivateSubscription(token: string) {
    return request("/subscriptions/reactivate", { method: "POST", token });
  },
  getProfile(token: string) {
    return request<Profile>("/profile/me", { token });
  },
  updateProfile(token: string, payload: { name: string; email: string }) {
    return request<Profile>("/profile/me", { method: "PUT", token, body: payload });
  },
  getDashboardSummary(token: string) {
    return request<DashboardSummary>("/dashboard/summary", { token });
  }
};
