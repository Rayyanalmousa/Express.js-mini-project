import { Request, Response } from "express";
import { getAllUsers ,   getUserById ,   updateUser  ,   deleteUser


 } from "../services/users_services";

// Get all users
export const getAllUsersController = async (
  req: Request,
  res: Response
) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const users = await getAllUsers(page, limit);

    res.status(200).json({
      users: users
    });

  } catch (error) {
    res.status(500).json({
      message: "Internal server error"
    });
  }
};



// Get user by ID
export const getUserByIdController = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid user ID"
      });
    }

    const user = await getUserById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    return res.status(200).json({
      user: user
    });

  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};




// Update user
export const updateUserController = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid user ID"
      });
    }

    const { name, email, role } = req.body;

    if (!name || !email || !role) {
      return res.status(400).json({
        message: "Name, email and role are required"
      });
    }

    const updatedUser = await updateUser(id, name, email, role);

    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    return res.status(200).json({
      message: "User updated successfully",
      user: updatedUser
    });

  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};



// Delete user
export const deleteUserController = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid user ID"
      });
    }

    const deletedUser = await deleteUser(id);

    if (!deletedUser) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    return res.status(200).json({
      message: "User deleted successfully",
      user: deletedUser
    });

  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};