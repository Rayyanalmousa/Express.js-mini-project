
import { Request, Response, NextFunction } from "express";

// Middleware to validate job data before sending it to the controller
export const validateJob = (
  req: Request,// information coming from the clien
  res: Response,// what we send back to the client
  next: NextFunction// allows us to continue to the next middleware or controller
) => {
  const {
    title,
    description,
    salary,
    location,
    job_type,
    status,
    company_id,
    category_id,
  } = req.body;//contains the data sent by the client

  // Check if the job title is provided and is not empty
  if (!title || typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({
      message: "Job title is required",
    });
  }

  // Check optional text fields
  const textFields = { description, location, job_type, status };

  for (const field in textFields) {
    const value = textFields[field as keyof typeof textFields];

    if (value !== undefined && value !== null && typeof value !== "string") {
      return res.status(400).json({
        message: `${field} must be a string`,
      });
    }
  }

  // Check if salary is a valid non-negative number
  if (
    salary !== undefined &&
    salary !== null &&
    (salary === "" ||
      !Number.isFinite(Number(salary)) ||//rejects invalid numbers such as NaN and Infinity
      Number(salary) < 0)//converts a numeric string into a number
  ) {
    return res.status(400).json({
      message: "Salary must be a valid non-negative number",
    });
  }

  // Check if company_id is provided and is a positive integer
  if (
    (typeof company_id !== "number" && typeof company_id !== "string") ||
    String(company_id).trim() === "" ||
    !Number.isInteger(Number(company_id)) ||
    Number(company_id) <= 0
  ) {
    return res.status(400).json({
      message: "A valid company_id is required",
    });
  }

  // Check category_id if it is provided (optional field)
  if (
    category_id !== undefined &&
    category_id !== null &&
    category_id !== "" &&
    ((typeof category_id !== "number" && typeof category_id !== "string") ||
      !Number.isInteger(Number(category_id)) ||
      Number(category_id) <= 0)
  ) {
    return res.status(400).json({
      message: "Category ID must be a valid positive number",
    });
  }

  next();// continue to the next controller
};

// Middleware to validate job search, filter, and pagination parameters
export const validateJobQuery = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const {
    page,
    limit,
    company_id,
    category_id,
    sortBy,
    order,
  } = req.query;// contains values from the URL after ?

  // Check page and limit     
  for (const [name, value] of Object.entries({ page, limit })) {
    if (
      value !== undefined &&
      (typeof value !== "string" ||
        !/^[1-9]\d*$/.test(value))
    ) {
      return res.status(400).json({
        message: `${name} must be a positive integer`,
      });
    }
  }

  // Check company_id and category_id filters  Object.entries() lets us validate both fields using one loop
  for (const [name, value] of Object.entries({ company_id, category_id })) {
    if (
      value !== undefined &&
      (typeof value !== "string" ||
        !/^[1-9]\d*$/.test(value))
    ) {
      return res.status(400).json({
        message: `${name} must be a positive integer`,
      });
    }
  }

  // Check allowed sorting columns
  if (
    sortBy !== undefined &&
    // allowing only three sorting columns
    !["id", "title", "salary"].includes(String(sortBy))
  ) {
    return res.status(400).json({
      message: "Invalid sortBy value",
    });
  }

  // Check sorting order
  if (
    order !== undefined &&
    !["ASC", "DESC"].includes(String(order).toUpperCase())
  ) {
    return res.status(400).json({
      message: "Order must be ASC or DESC",
    });
  }

  next();
};
