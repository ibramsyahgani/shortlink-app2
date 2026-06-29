import { z } from "zod";

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const loginSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .email("Enter a valid email address"),
  password: z
    .string({ required_error: "Password is required" })
    .min(1, "Password is required"),
});

// ─── Links ────────────────────────────────────────────────────────────────────
const slugRegex = /^[a-zA-Z0-9-]+$/;

export const createLinkSchema = z.object({
  originalUrl: z
    .string({ required_error: "Original URL is required" })
    .url("Enter a valid URL (include https://)"),
  slug: z
    .string()
    .regex(slugRegex, "Slug may only contain letters, numbers, and hyphens")
    .min(1, "Slug must be at least 1 character")
    .max(64, "Slug must be at most 64 characters")
    .optional()
    .or(z.literal("")),
  status: z.enum(["active", "inactive"]).default("active"),
});

export const updateLinkSchema = z.object({
  originalUrl: z.string().url("Enter a valid URL").optional(),
  slug: z
    .string()
    .regex(slugRegex, "Slug may only contain letters, numbers, and hyphens")
    .min(1)
    .max(64)
    .optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

// ─── Query params ─────────────────────────────────────────────────────────────
export const linksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  status: z.enum(["active", "inactive", "all"]).default("all"),
  sortBy: z
    .enum(["createdAt", "updatedAt", "clicks", "slug"])
    .default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type CreateLinkInput = z.infer<typeof createLinkSchema>;
export type UpdateLinkInput = z.infer<typeof updateLinkSchema>;
export type LinksQuery = z.infer<typeof linksQuerySchema>;
