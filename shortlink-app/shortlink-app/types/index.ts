import type { Link, ClickLog } from "@/db/schema";

// ─── API Response Wrappers ─────────────────────────────────────────────────────
export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  error: string;
  details?: Record<string, string[]>;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ─── Pagination ───────────────────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ─── Links ────────────────────────────────────────────────────────────────────
export type { Link, ClickLog };

export type LinkStatus = "active" | "inactive";

export type SortField = "createdAt" | "updatedAt" | "clicks" | "slug";
export type SortOrder = "asc" | "desc";

export interface LinksQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: LinkStatus | "all";
  sortBy?: SortField;
  sortOrder?: SortOrder;
  dateFrom?: string;
  dateTo?: string;
}

export interface CreateLinkInput {
  originalUrl: string;
  slug?: string;
  status?: LinkStatus;
}

export interface UpdateLinkInput {
  originalUrl?: string;
  slug?: string;
  status?: LinkStatus;
}

// ─── Analytics ────────────────────────────────────────────────────────────────
export interface AnalyticsSummary {
  totalClicks: number;
  totalLinks: number;
  activeLinks: number;
  inactiveLinks: number;
  topLinks: Array<Link & { percentage: number }>;
  recentActivity: ClickLog[];
  clicksByDate: Array<{ date: string; clicks: number }>;
  mostActiveLink: Link | null;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export interface DashboardStats {
  totalLinks: number;
  totalClicks: number;
  activeLinks: number;
  inactiveLinks: number;
  recentLinks: Link[];
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface SessionPayload {
  userId: number;
  email: string;
  name: string;
}
