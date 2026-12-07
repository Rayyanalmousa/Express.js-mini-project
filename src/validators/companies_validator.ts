
import { Request, Response, NextFunction } from "express";

export const validateCompany = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { name, description, employer_id } = req.body;

  // Check company name
  if (!name || typeof name !== "string" || name.trim() === "") {
    return res.status(400).json({
      message: "Company name is required",
    });
  }

  // Check employer ID
  if (
    employer_id === undefined ||
    !Number.isInteger(Number(employer_id)) ||
    Number(employer_id) <= 0
  ) {
    return res.status(400).json({
      message: "A valid employer_id is required",
    });
  }

  // Description is NUMERIC(10,0) in our database
  if (
    description !== undefined &&
    description !== null &&
    description !== "" &&
    !Number.isFinite(Number(description))
  ) {
    return res.status(400).json({
      message: "Description must be a number",
    });
  }

  next();
};
