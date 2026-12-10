
import { Router } from "express";
import {
  getCompanies,
  getCompany,
  addCompany,
  editCompany,
  removeCompany,
} from "../controllers/companies_controller";

import { validateCompany } from "../validators/companies_validator";

const router = Router();

// Get all companies
router.get("/", getCompanies);

// Get one company by ID
router.get("/:id", getCompany);

// Create a company
router.post("/", validateCompany, addCompany);

// Update a company
router.put("/:id", validateCompany, editCompany);

// Delete a company
router.delete("/:id", removeCompany);

export default router;
