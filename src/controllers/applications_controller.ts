import { Response } from "express";
import { AuthRequest } from "../middleware/auth_middleware";
import {
  getAllApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
} from "../services/applications_services";
import { removeStoredFileIfUnused } from "../utils/files";

// Errors are not caught here: Express 5 forwards them to the global error handler.

// Get all applications (paginated)
export const getApplications = async (req: AuthRequest, res: Response) => {
  const result = await getAllApplications(req.user!, res.locals.query);

  res.status(200).json(result);
};

// Get an application by ID
export const getApplication = async (req: AuthRequest, res: Response) => {
  const application = await getApplicationById(req.user!, res.locals.params.id);

  res.status(200).json(application);
};

// Apply to a job
export const addApplication = async (req: AuthRequest, res: Response) => {
  const application = await createApplication(req.user!, req.body);

  res.status(201).json({
    message: "Application submitted successfully",
    application,
  });
};

// Update an application
export const editApplication = async (req: AuthRequest, res: Response) => {
  const application = await updateApplication(req.user!, res.locals.params.id, req.body);

  res.status(200).json({
    message: "Application updated successfully",
    application,
  });
};

// Delete an application (and its CVs)
export const removeApplication = async (req: AuthRequest, res: Response) => {
  const removedPaths = await deleteApplication(req.user!, res.locals.params.id);
  await Promise.all(removedPaths.map(removeStoredFileIfUnused));

  res.status(200).json({
    message: "Application deleted successfully",
  });
};
