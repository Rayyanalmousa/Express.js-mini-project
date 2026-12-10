import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import multer from "multer";
import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/app_error";
import { UPLOAD_DIR, removeFileQuietly } from "../utils/files";

const MAX_FILE_SIZE_MB = Number(process.env.MAX_FILE_SIZE_MB) || 5;
const ALLOWED_EXTENSIONS = new Set([".pdf", ".doc", ".docx"]);
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, UPLOAD_DIR),
    // Random name: the client's file name is never used on disk
    filename: (_req, file, callback) =>
      callback(null, `${Date.now()}-${randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (!ALLOWED_EXTENSIONS.has(extension) || !ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return callback(AppError.badRequest("Only PDF, DOC and DOCX files are allowed"));
    }
    callback(null, true);
  },
});

// Accepts one file in the multipart field "file".
// If the request fails later (validation, database...), the global error handler
// calls req.onError so the uploaded file does not stay on disk.
export const uploadCvFile = (req: Request, res: Response, next: NextFunction) => {
  upload.single("file")(req, res, (error) => {
    if (error) return next(error);

    if (req.file) {
      const uploadedPath = req.file.path;
      (req as Request & { onError?: () => void }).onError = () => {
        void removeFileQuietly(uploadedPath);
      };
    }
    next();
  });
};
