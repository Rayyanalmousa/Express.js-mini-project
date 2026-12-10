import { z } from "zod";

// :id route parameter -> positive integer
export const idParamSchema = z.object({
  id: z.coerce
    .number({ error: "id must be a number" })
    .int("id must be an integer")
    .positive("id must be greater than 0"),
});

// ?page=1&limit=10
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1, "page must be at least 1").default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, "limit must be at least 1")
    .max(100, "limit cannot exceed 100")
    .default(10),
});

export const orderSchema = z.enum(["asc", "desc"]).default("desc");

export const positiveIdSchema = z.coerce.number().int().positive();

// Treat an empty query value (?status=) like "not provided"
export const emptyToUndefined = (value: unknown) => (value === "" ? undefined : value);
