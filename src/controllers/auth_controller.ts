import { register , login } from "../services/auth_services";
import { Request, Response } from "express";
import { AuthRequest } from "../middleware/auth_middleware";

export const registerController = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    const newUser = await register(name, email, password, role);

    res.status(201).json({
      message: "User registered successfully",
      user: newUser
    });

  }catch (error) {
  if (error instanceof Error) {
    res.status(400).json({
      message: error.message
    });
  } else {
    res.status(500).json({
      message: "Internal server error"
    });
  }
}
};



export const loginController = async (
  req: Request,
  res: Response
) => {
try{
    const { email, password } = req.body;

    const { user, token } = await login(email, password);


    // Set the token in an HTTP-only cookie
    res.cookie("token", token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 24 * 60 * 60 * 1000
});



     res.status(200).json({
      message: "User logged in successfully",
      user: user
    });

}catch (error) {
  if (error instanceof Error) {
    res.status(400).json({
      message: error.message
    });
  } else {
    res.status(500).json({
      message: "Internal server error"
    });
  }


}

};

export const meController = (req: AuthRequest, res: Response) => {
  res.status(200).json({
    user: req.user
  });
};

// Logout Controller
export const logoutController = (req: Request, res: Response) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict"
  });

  res.status(200).json({
    message: "User logged out successfully"
  });
};