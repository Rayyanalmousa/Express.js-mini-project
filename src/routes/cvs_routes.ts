import { Router } from "express";
import {
  getCvs,
  getCv,
  addCv,
  editCv,
  removeCv,
  downloadCv,
} from "../controllers/cvs_controller";
import { authMiddleware } from "../middleware/auth_middleware";
import { authorizeMiddleware } from "../middleware/authorize_middleware";
import { uploadCvFile } from "../middleware/upload_middleware";
import { validateRequest } from "../middleware/validation_middleware";
import { idParamSchema } from "../validators/common_validator";
import { createCvSchema, listCvsQuerySchema, updateCvSchema } from "../validators/cvs_validator";

const router = Router();

// Every CV route requires a logged-in user or employer
router.use(authMiddleware);
router.use(authorizeMiddleware("user", "employer"));

// List CVs (users: their own, employers: CVs of applications for their jobs)
router.get("/", validateRequest({ query: listCvsQuerySchema }), getCvs);

// Download the file (must be declared before "/:id")
router.get("/:id/download", validateRequest({ params: idParamSchema }), downloadCv);

// Get one CV
router.get("/:id", validateRequest({ params: idParamSchema }), getCv);

// Upload (multipart/form-data: "file" + application_id) - users only
router.post(
  "/",
  authorizeMiddleware("user"),
  uploadCvFile,
  validateRequest({ body: createCvSchema }),
  addCv
);

// Rename and/or replace the file - users only
router.put(
  "/:id",
  authorizeMiddleware("user"),
  uploadCvFile,
  validateRequest({ params: idParamSchema, body: updateCvSchema }),
  editCv
);

// Delete - users only
router.delete(
  "/:id",
  authorizeMiddleware("user"),
  validateRequest({ params: idParamSchema }),
  removeCv
);

export default router;
