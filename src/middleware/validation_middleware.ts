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

// Validates (and converts) route params, query string and body with Zod.
// A failure goes to the global error handler (400 VALIDATION_ERROR).
// The parsed values are stored in res.locals because Express 5 makes req.query read-only.
// Example: router.get("/", validateRequest({ query: listSchema }), controller)
//          const { page, limit } = res.locals.query;
export const validateRequest = (schemas: {
  params?: ZodType;
  query?: ZodType;
  body?: ZodType;
}) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (schemas.params) res.locals.params = schemas.params.parse(req.params);
      if (schemas.query) res.locals.query = schemas.query.parse(req.query);
      if (schemas.body) req.body = schemas.body.parse(req.body ?? {});
      next();
    } catch (error) {
      next(error);
    }
  };
};
