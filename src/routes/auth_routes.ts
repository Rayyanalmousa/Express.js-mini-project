import { Router } from "express";
import { loginController, meController, registerController ,   logoutController} from "../controllers/auth_controller";
import { authMiddleware } from "../middleware/auth_middleware";
import { validationMiddleware } from "../middleware/validation_middleware";
import { registerSchema, loginSchema } from "../validators/auth_validator";



const router = Router();

// Register route
router.post("/register", validationMiddleware(registerSchema), registerController);
// Login route
router.post("/login", validationMiddleware(loginSchema), loginController);


// Get current logged-in user (Protected route)
router.get("/me", authMiddleware, meController);
// Logout route
router.post("/logout", logoutController);





export default router;