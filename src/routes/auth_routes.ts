import { Router } from "express";
import { loginController, meController, registerController ,   logoutController} from "../controllers/auth_controller";
import { authMiddleware } from "../middleware/auth_middleware";



const router = Router();

// Register route
router.post("/register", registerController);
// Login route
router.post("/login", loginController);
export default router;

// Get current logged-in user (Protected route)
router.get("/me", authMiddleware, meController);
// Logout route
router.post("/logout", logoutController);