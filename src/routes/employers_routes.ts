
import { Router } from "express";

import {
  getEmployerByIdController,
  updateEmployerController,
  deleteEmployerController
} from "../controllers/employers_controller";

import { authMiddleware } from "../middleware/auth_middleware";

import {
  authorizeMiddleware,
  checkOwnership
} from "../middleware/authorize_middleware";

const router = Router();

// Authentication + Authorization
router.use(authMiddleware);
router.use(authorizeMiddleware("employer"));

// Get own account
router.get("/:id", checkOwnership, getEmployerByIdController);

// Update own account
router.put("/:id", checkOwnership, updateEmployerController);

// Delete own account
router.delete("/:id", checkOwnership, deleteEmployerController);

export default router;
