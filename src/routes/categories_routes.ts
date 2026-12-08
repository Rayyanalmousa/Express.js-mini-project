
import { Router } from "express";
import {
  getCategories,
  getCategory,
  addCategory,
  editCategory,
  removeCategory,
} from "../controllers/categories_controller";

import { validateCategory } from "../validators/categories_validator";

const router = Router();

// Get all categories
router.get("/", getCategories);

// Get one category by ID
router.get("/:id", getCategory);

// Create a category
router.post("/", validateCategory, addCategory);

// Update a category
router.put("/:id", validateCategory, editCategory);

// Delete a category
router.delete("/:id", removeCategory);

export default router;
