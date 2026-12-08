
import { Router } from "express";

import {
  getUserByIdController,
  updateUserController,
  deleteUserController
} from "../controllers/users_controller";

import { authMiddleware } from "../middleware/auth_middleware";

import {
  authorizeMiddleware,
  checkOwnership
} from "../middleware/authorize_middleware";

const router = Router();

// Authentication + Authorization
router.use(authMiddleware);
router.use(authorizeMiddleware("user"));

// Get own account
router.get("/:id", checkOwnership, getUserByIdController);

// Update own account
router.put("/:id", checkOwnership, updateUserController);

// Delete own account
router.delete("/:id", checkOwnership, deleteUserController);

export default router;
