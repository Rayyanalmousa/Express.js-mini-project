
import { Request, Response, NextFunction } from "express";

export const validateCategory = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { category_name } = req.body;

  if (
    !category_name ||
    typeof category_name !== "string" ||
    category_name.trim() === ""
  ) {
    return res.status(400).json({
      message: "Category name is required",
    });
  }

  next();
};
