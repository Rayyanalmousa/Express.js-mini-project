import { z } from "zod";
import {
  emptyToUndefined,
  orderSchema,
  paginationQuerySchema,
  positiveIdSchema,
} from "./common_validator";

const fileNameSchema = z
  .string()
  .trim()
  .min(1, "file_name cannot be empty")
  .max(255, "file_name cannot exceed 255 characters"); // VARCHAR(255) in the database

// POST /api/cvs (multipart/form-data: the file is in the "file" field)
// Multipart values arrive as strings, so application_id is converted to a number.
export const createCvSchema = z.object({
  application_id: positiveIdSchema,
  file_name: fileNameSchema.optional(),
});

// PUT /api/cvs/:id (optionally with a new "file")
export const updateCvSchema = z.object({
  file_name: fileNameSchema.optional(),
});

// GET /api/cvs?page=1&limit=10&application_id=1&search=cv&sortBy=uploaded_at&order=desc
export const listCvsQuerySchema = paginationQuerySchema.extend({
  application_id: z.preprocess(emptyToUndefined, positiveIdSchema.optional()),
  search: z.preprocess(emptyToUndefined, z.string().trim().min(1).max(100).optional()),
  sortBy: z.enum(["uploaded_at", "file_name", "id"]).default("uploaded_at"),
  order: orderSchema,
});

export type CreateCvInput = z.infer<typeof createCvSchema>;
export type UpdateCvInput = z.infer<typeof updateCvSchema>;
export type ListCvsQuery = z.infer<typeof listCvsQuerySchema>;
