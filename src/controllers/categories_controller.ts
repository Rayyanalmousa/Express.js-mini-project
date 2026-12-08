
import { Request, Response } from "express";
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../services/categories_services";

// Get all categories
export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await getAllCategories();

    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving categories",
    });
  }
};

// Get one category by ID
export const getCategory = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    // Check if the ID is valid
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const category = await getCategoryById(id);

    // Check if the category exists
    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    res.status(200).json(category);
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving category",
    });
  }
};

// Create a new category
export const addCategory = async (req: Request, res: Response) => {
  try {
    const { category_name, description } = req.body;

    const category = await createCategory(
      category_name,
      description || null
    );

    res.status(201).json({
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error creating category",
    });
  }
};

// Update a category
export const editCategory = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { category_name, description } = req.body;

    // Check if the ID is valid
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const category = await updateCategory(
      id,
      category_name,
      description || null
    );

    // Check if the category exists
    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    res.status(200).json({
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating category",
    });
  }
};

// Delete a category
export const removeCategory = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    // Check if the ID is valid
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const category = await deleteCategory(id);

    // Check if the category exists
    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    res.status(200).json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting category. It may be linked to existing jobs.",
    });
  }
};
