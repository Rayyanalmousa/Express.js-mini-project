
import { Router } from "express";
import {
  getJobs,
  getJob,
  addJob,
  editJob,
  removeJob,
} from "../controllers/jobs_controller";

import {
  validateJob,
  validateJobQuery,
} from "../validators/jobs_validator";

const router = Router();

// Get all jobs with query validation
router.get("/", validateJobQuery, getJobs);

// Get one job by ID
router.get("/:id", getJob);

// Create a job after validation
router.post("/", validateJob, addJob);

// Update a job after validation
router.put("/:id", validateJob, editJob);

// Delete a job
router.delete("/:id", removeJob);

export default router;
