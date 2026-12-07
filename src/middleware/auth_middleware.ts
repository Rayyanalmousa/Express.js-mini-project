

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Define the authenticated request
export interface AuthRequest extends Request {
  user?: {
    id: number;
    role: string;
  };
}

// Authentication Middleware
export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    // Get token from cookie
    const token = req.cookies?.token;

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    // Check JWT secret
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      return res.status(500).json({
        message: "JWT secret is not configured"
      });
    }

    // Verify token
    const decoded = jwt.verify(token, secret) as {
      id: number;
      role: string;
    };

    // Attach user information to request
    req.user = decoded;

    // Continue to the next middleware or controller
    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
};


