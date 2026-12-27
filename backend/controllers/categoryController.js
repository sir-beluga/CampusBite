const categoryModel = require('../models/categoryModel');
const { AppError } = require('../middleware/errorHandler');

/**
 * GET /api/categories - Retrieve all food categories.
 */
function getCategories(req, res, next) {
  try {
    const categories = categoryModel.findAll();
    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/categories/:id - Retrieve a single category by ID.
 */
function getCategoryById(req, res, next) {
  try {
    const category = categoryModel.findById(req.parsedId);
    if (!category) {
      return next(new AppError('Category not found', 404));
    }
    return res.status(200).json({
      success: true,
      data: category
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/categories - Create a new food category.
 */
function createCategory(req, res, next) {
  try {
    const { category_name, description = '' } = req.body;
    const existing = categoryModel.findByName(category_name);
    if (existing) {
      return next(new AppError('Category with this name already exists', 409));
    }

    const created = categoryModel.create({ category_name, description });
    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: created
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/categories/:id - Update an existing food category.
 */
function updateCategory(req, res, next) {
  try {
    const id = req.parsedId;
    const existing = categoryModel.findById(id);
    if (!existing) {
      return next(new AppError('Category not found', 404));
    }

    const { category_name, description } = req.body;
    if (category_name !== undefined) {
      const duplicate = categoryModel.findByName(category_name);
      if (duplicate && duplicate.category_id !== id) {
        return next(new AppError('Category with this name already exists', 409));
      }
    }

    const updated = categoryModel.update(id, { category_name, description });
    return res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: updated
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/categories/:id - Delete a food category if it has no linked food items.
 */
function deleteCategory(req, res, next) {
  try {
    const id = req.parsedId;
    const existing = categoryModel.findById(id);
    if (!existing) {
      return next(new AppError('Category not found', 404));
    }

    const linkedItems = categoryModel.countFoodItems(id);
    if (linkedItems > 0) {
      return next(
        new AppError('Cannot delete category that still contains food items', 409)
      );
    }

    categoryModel.remove(id);
    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};
