
import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth_middleware";

// Check account role
export const authorizeMiddleware = (...allowedRoles: string[]) => {
  return (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {

    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    next();
  };
};

// Check account ownership
export const checkOwnership = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {

  const requestedId = Number(req.params.id);

  if (isNaN(requestedId) || requestedId <= 0) {
    return res.status(400).json({
      message: "Invalid ID"
    });
  }

  if (req.user?.id !== requestedId) {
    return res.status(403).json({
      message: "You can only access your own account"
    });
  }

  next();
};
