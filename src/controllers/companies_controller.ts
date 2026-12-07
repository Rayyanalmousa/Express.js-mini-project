
import { Request, Response } from "express";
import {
  getAllCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
} from "../services/companies_services";

// Get all companies
export const getCompanies = async (req: Request, res: Response) => {
  try {
    const companies = await getAllCompanies();

    res.status(200).json(companies);
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving companies",
    });
  }
};

// Get a company by ID
export const getCompany = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    // Check if the ID is valid
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid company ID",
      });
    }

    const company = await getCompanyById(id);

    // Check if the company exists
    if (!company) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    res.status(200).json(company);
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving company",
    });
  }
};

// Create a new company
export const addCompany = async (req: Request, res: Response) => {
  try {
    const { name, description, employer_id } = req.body;

    const company = await createCompany(
      name,
      description === undefined || description === "" ? null : Number(description),
      Number(employer_id)
    );

    res.status(201).json({
      message: "Company created successfully",
      company,
    });
  } catch (error) {
    // Handle the case where the employer does not exist
    if (error instanceof Error && error.message === "Employer not found") {
      return res.status(400).json({
        message: error.message,
      });
    }

    res.status(500).json({
      message: "Error creating company",
    });
  }
};

// Update a company
export const editCompany = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { name, description, employer_id } = req.body;

    // Check if the ID is valid
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid company ID",
      });
    }

    const company = await updateCompany(
      id,
      name,
      description === undefined || description === "" ? null : Number(description),
      Number(employer_id)
    );

    // Check if the company exists
    if (!company) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    res.status(200).json({
      message: "Company updated successfully",
      company,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Employer not found") {
      return res.status(400).json({
        message: error.message,
      });
    }

    res.status(500).json({
      message: "Error updating company",
    });
  }
};

// Delete a company
export const removeCompany = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    // Check if the ID is valid
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid company ID",
      });
    }

    const company = await deleteCompany(id);

    // Check if the company exists
    if (!company) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    res.status(200).json({
      message: "Company deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting company. The company may be linked to existing jobs.",
    });
  }
};
