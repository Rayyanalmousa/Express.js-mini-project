import { Router } from "express";
import {
  getApplications,
  getApplication,
  addApplication,
  editApplication,
  removeApplication,
} from "../controllers/applications_controller";
import { authMiddleware } from "../middleware/auth_middleware";
import { authorizeMiddleware } from "../middleware/authorize_middleware";
import { validateRequest } from "../middleware/validation_middleware";
import { idParamSchema } from "../validators/common_validator";
import {
  createApplicationSchema,
  listApplicationsQuerySchema,
  updateApplicationSchema,
} from "../validators/applications_validator";

const router = Router();

// Every application route requires a logged-in user or employer
router.use(authMiddleware);
router.use(authorizeMiddleware("user", "employer"));

// List applications (users: their own, employers: applications for their jobs)
router.get("/", validateRequest({ query: listApplicationsQuerySchema }), getApplications);

// Get one application
router.get("/:id", validateRequest({ params: idParamSchema }), getApplication);

// Apply to a job (users only)
router.post(
  "/",
  authorizeMiddleware("user"),
  validateRequest({ body: createApplicationSchema }),
  addApplication
);

// Update: user -> cv, employer -> status
router.put(
  "/:id",
  validateRequest({ params: idParamSchema, body: updateApplicationSchema }),
  editApplication
);

// Withdraw an application (users only)
router.delete(
  "/:id",
  authorizeMiddleware("user"),
  validateRequest({ params: idParamSchema }),
  removeApplication
);

export default router;
