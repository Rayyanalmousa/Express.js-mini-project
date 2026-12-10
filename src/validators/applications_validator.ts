import { z } from "zod";
import {
  emptyToUndefined,
  orderSchema,
  paginationQuerySchema,
  positiveIdSchema,
} from "./common_validator";

export const APPLICATION_STATUSES = ["Pending", "Accepted", "Rejected"] as const;

const cvSchema = z
  .string()
  .trim()
  .min(1, "cv cannot be empty")
  .max(355, "cv cannot exceed 355 characters"); // VARCHAR(355) in the database

// POST /api/applications  (the applicant is always the logged-in user)
export const createApplicationSchema = z.strictObject({
  job_id: positiveIdSchema,
  cv: cvSchema.optional(),
});

// PUT /api/applications/:id  (users change the cv, employers change the status)
export const updateApplicationSchema = z
  .strictObject({
    cv: cvSchema.optional(),
    status: z.enum(APPLICATION_STATUSES).optional(),
  })
  .refine((body) => body.cv !== undefined || body.status !== undefined, {
    message: "Provide at least one field to update (cv or status)",
  });

// GET /api/applications?page=1&limit=10&status=Pending&job_id=1&sortBy=date&order=desc
export const listApplicationsQuerySchema = paginationQuerySchema.extend({
  status: z.preprocess(emptyToUndefined, z.enum(APPLICATION_STATUSES).optional()),
  job_id: z.preprocess(emptyToUndefined, positiveIdSchema.optional()),
  sortBy: z.enum(["date", "status", "id"]).default("date"),
  order: orderSchema,
});

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
export type UpdateApplicationInput = z.infer<typeof updateApplicationSchema>;
export type ListApplicationsQuery = z.infer<typeof listApplicationsQuerySchema>;
