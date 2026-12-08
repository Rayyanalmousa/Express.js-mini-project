import { Request, Response, NextFunction } from "express";
import { ZodType, ZodError } from "zod";

export const validationMiddleware = (schema: ZodType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({// 400 Bad Request
          message: "Validation error",
          error: error.issues
        });
      } else {
        console.error(error);

        return res.status(500).json({ // 500 Internal Server Error
          message: "Internal server error"
        });
      }
    }
  };
};