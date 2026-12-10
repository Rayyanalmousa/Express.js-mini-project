import fs from "fs";
import { Response } from "express";
import { AuthRequest } from "../middleware/auth_middleware";
import { getAllCvs, getCvById, createCv, updateCv, deleteCv } from "../services/cvs_services";
import { AppError } from "../utils/app_error";
import { removeStoredFileIfUnused, resolveStoredPath } from "../utils/files";

// Errors are not caught here: Express 5 forwards them to the global error handler.

// Get all CVs (paginated)
export const getCvs = async (req: AuthRequest, res: Response) => {
  const result = await getAllCvs(req.user!, res.locals.query);

  res.status(200).json(result);
};

// Get a CV by ID
export const getCv = async (req: AuthRequest, res: Response) => {
  const cv = await getCvById(req.user!, res.locals.params.id);

  res.status(200).json(cv);
};

// Upload a CV
export const addCv = async (req: AuthRequest, res: Response) => {
  const cv = await createCv(req.user!, req.body, req.file);

  res.status(201).json({
    message: "CV uploaded successfully",
    cv,
  });
};

// Update a CV (name and/or file)
export const editCv = async (req: AuthRequest, res: Response) => {
  const { cv, replacedPath } = await updateCv(req.user!, res.locals.params.id, req.body, req.file);

  if (replacedPath) {
    await removeStoredFileIfUnused(replacedPath);
  }

  res.status(200).json({
    message: "CV updated successfully",
    cv,
  });
};

// Delete a CV
export const removeCv = async (req: AuthRequest, res: Response) => {
  const storedPath = await deleteCv(req.user!, res.locals.params.id);
  await removeStoredFileIfUnused(storedPath);

  res.status(200).json({
    message: "CV deleted successfully",
  });
};

// Download the CV file (only for people allowed to see the CV)
export const downloadCv = async (req: AuthRequest, res: Response) => {
  const cv = await getCvById(req.user!, res.locals.params.id);
  const absolutePath = resolveStoredPath(cv.file_path);

  if (!fs.existsSync(absolutePath)) {
    throw AppError.notFound("The CV file is missing on the server");
  }

  res.download(absolutePath, cv.file_name);
};
