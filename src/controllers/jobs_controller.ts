
import { Request, Response } from "express";
import {
  getAllJobs,//these are 5 service functions that perform the actual database operations
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} from "../services/jobs_service";

// Get all jobs with pagination, search, filtering, and sorting
export const getJobs = async (req: Request, res: Response) => {
  try {
    const result = await getAllJobs(req);//call the service function to get all jobs with the request parameters

    res.status(200).json(result);//
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving jobs",
    });
  }
};

// Get one job by ID
export const getJob = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);// Gets the ID from the URL and converts it into a number

    // Check if the ID is valid
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    const job = await getJobById(id);

    // Check if the job exists
    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    res.status(200).json(job);
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving job",
    });
  }
};

// Create a new job
export const addJob = async (req: Request, res: Response) => {
  try {
    const job = await createJob(req.body);

    res.status(201).json({
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    // Handle missing company or category
    if (error instanceof Error) {
      if (
        error.message === "Company not found" ||
        error.message === "Category not found"
      ) {
        return res.status(400).json({
          message: error.message,
        });
      }
    }

    res.status(500).json({
      message: "Error creating job",
    });
  }
};

// Update an existing job
export const editJob = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);//gets the job ID from the URL and converts it into a number

    // Check if the ID is valid
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    const job = await updateJob(id, req.body);

    // Check if the job exists
    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    res.status(200).json({
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    // Handle missing company or category
    if (error instanceof Error) {
      if (
        error.message === "Company not found" ||
        error.message === "Category not found"
      ) {
        return res.status(400).json({
          message: error.message,
        });
      }
    }

    res.status(500).json({
      message: "Error updating job",
    });
  }
};

// Delete a job
export const removeJob = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    // Check if the ID is valid
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid job ID",
      });
    }

    const job = await deleteJob(id);

    // Check if the job exists
    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    res.status(200).json({
      message: "Job deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting job. It may be linked to existing applications.",
    });
  }
};
