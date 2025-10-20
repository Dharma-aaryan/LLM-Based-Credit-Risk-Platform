// src/services/api.ts

// We always call paths like "/api/..." so Vite proxies to http://127.0.0.1:3001
const API_BASE = ""; // don't change this unless you remove the Vite proxy

export class ApiError extends Error {
  status?: number;
  url?: string;
  body?: string;
  constructor(msg: string, status?: number, url?: string, body?: string) {
    super(msg);
    this.name = "ApiError";
    this.status = status;
    this.url = url;
    this.body = body;
  }
}

function toApiPath(path: string) {
  // Ensures every request starts with "/api"
  return `${API_BASE}${path.startsWith("/api") ? "" : "/api"}${path}`;
}

function tryParseJson(text: string | null) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function fetchJson<T>(
  path: string,
  init: RequestInit = {},
  timeoutMs = 10000
): Promise<T> {
  const url = toApiPath(path);
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init.headers || {}),
      },
      signal: ctrl.signal,
    });

    const text = await res.text();
    const json = tryParseJson(text);

    if (!res.ok) {
      const serverMsg =
        (json && ((json as any).message || (json as any).error)) ||
        (text && text.slice(0, 400));
      throw new ApiError(
        `Request failed: ${res.status} ${res.statusText}${
          serverMsg ? ` — ${serverMsg}` : ""
        }`,
        res.status,
        url,
        text || undefined
      );
    }

    // allow empty 204s
    return (json as T) ?? ({} as T);
  } catch (err) {
    const e = err as Error;
    if (e.name === "AbortError") {
      throw new ApiError("Request timed out", undefined, url);
    }
    if (e instanceof ApiError) throw e;
    throw new ApiError(e?.message || "Network error", undefined, url);
  } finally {
    clearTimeout(id);
  }
}

/* =========================
   Types
   ========================= */

export interface Application {
  id: number;
  applicant_name: string;
  email: string;
  phone: string;
  loan_amount: number;
  loan_purpose: string;
  credit_score: number | null;
  annual_income: number | null;
  employment_status: string;
  status: "pending" | "approved" | "rejected";
  risk_level: "low" | "medium" | "high";
  created_at: string | null;
  updated_at: string | null;
}

export interface Stats {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  approvalRate: number;   // e.g., 42.3
  rejectionRate: number;  // e.g., 12.7
}

/** Analytics: risk-metrics */
export interface RiskMetrics {
  totalAccounts: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  averageRiskScore: number; // integer avg of latest scores
  highRiskPercentage?: number; // optional, some UIs reference this
}

/** Analytics: delinquency */
export interface DelinquencySnapshot {
  totalDelinquent: number;
  averageDaysPastDue: number;
  totalAmountPastDue: number;
  delinquencyRate?: number; // optional; some servers compute it
}

/** Analytics: risk-distribution */
export interface RiskDistributionRow {
  risk_level: string;         // "low" | "medium" | "high" | "unknown"
  count: number;              // customers in that bucket
  total_exposure: number;     // sum of exposure
  avg_credit_score: number;   // average score in bucket
}

/** Chat */
export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}
export interface ChatResponse {
  reply: string;
}

/* =========================
   Public API
   ========================= */

export const api = {
  // Health
  health(): Promise<{ ok: boolean }> {
    return fetchJson("/health");
  },

  // Applications
  getApplications(): Promise<Application[]> {
    return fetchJson("/applications");
  },

  getStats(): Promise<Stats> {
    return fetchJson("/applications/stats");
  },

  getApplication(id: number): Promise<Application> {
    return fetchJson(`/applications/${id}`);
  },

  createApplication(data: Partial<Application>): Promise<{ id: number }> {
    return fetchJson("/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  },

  updateStatus(
    id: number,
    status: "pending" | "approved" | "rejected"
  ): Promise<void> {
    return fetchJson(`/applications/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  },

  // --- Analytics (aligned with your backend routes) ---
  // If your server exposes /risk-metrics, /delinquency, /risk-distribution,
  // call them directly; the toApiPath() will prefix /api.
  getRiskMetrics(): Promise<RiskMetrics> {
    return fetchJson("/risk-metrics");
  },

  getDelinquency(): Promise<DelinquencySnapshot> {
    return fetchJson("/delinquency");
  },

  getRiskDistribution(): Promise<RiskDistributionRow[]> {
    return fetchJson("/risk-distribution");
  },

  // If/when you enable these on the server:
  getAccountTypes(): Promise<Array<{ account_type: string; count: number }>> {
    return fetchJson("/analytics/account-types");
  },

  getUtilization(): Promise<
    Array<{ customer_id: number; utilization: number }>
  > {
    return fetchJson("/analytics/utilization");
  },

  // Optional: generic query executor for your Data Explorer
  runAdHocQuery(sql: string): Promise<{ columns: string[]; rows: any[] }> {
    return fetchJson("/query/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sql }),
    });
  },

  // --- Chat (if you wire a /chat endpoint) ---
  sendChat(messages: ChatMessage[]): Promise<ChatResponse> {
    return fetchJson("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    });
  },
};
