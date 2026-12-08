
import { Request, Response } from "express";

import {  getAllEmployers,getEmployerById,  updateEmployer,deleteEmployer} from "../services/employers_services";


  
  


// Get all employers
export const getAllEmployersController = async (
  req: Request,
  res: Response
) => {
  try {
    const page = Number(req.query.page) || 1;     //pagination 
    const limit = Number(req.query.limit) || 10;

    if (page < 1 || limit < 1) {
      return res.status(400).json({
        message: "Invalid pagination values"
      });
    }

    const employers = await getAllEmployers(page, limit);

    return res.status(200).json({
      employers: employers
    });

  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// Get employer by ID
export const getEmployerByIdController = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid employer ID"
      });
    }

    const employer = await getEmployerById(id);

    if (!employer) {
      return res.status(404).json({
        message: "Employer not found"
      });
    }

    return res.status(200).json({
      employer: employer
    });

  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// Update employer
export const updateEmployerController = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid employer ID"
      });
    }

    const { name, email, role } = req.body;

    if (!name || !email || !role) {
      return res.status(400).json({
        message: "Name, email and role are required"
      });
    }

    const updatedEmployer = await updateEmployer(
      id,
      name,
      email,
      role
    );

    if (!updatedEmployer) {
      return res.status(404).json({
        message: "Employer not found"
      });
    }

    return res.status(200).json({
      message: "Employer updated successfully",
      employer: updatedEmployer
    });

  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// Delete employer
export const deleteEmployerController = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid employer ID"
      });
    }

    const deletedEmployer = await deleteEmployer(id);

    if (!deletedEmployer) {
      return res.status(404).json({
        message: "Employer not found"
      });
    }

    return res.status(200).json({
      message: "Employer deleted successfully",
      employer: deletedEmployer
    });

  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};
