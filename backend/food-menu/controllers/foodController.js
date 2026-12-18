const foodModel = require('../models/foodModel');
const categoryModel = require('../models/categoryModel');
const { AppError } = require('../middleware/errorHandler');

/**
 * GET /api/foods - Retrieve food items with optional filters.
 * Supports query params: category_id, category, available (true/false), search.
 */
function getFoods(req, res, next) {
  try {
    const { category_id, category, available, search } = req.query;
    const filters = {};

    if (category_id !== undefined) {
      const parsedCategoryId = Number(category_id);
      if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
        return next(new AppError('Invalid category_id query parameter', 400));
      }
      filters.category_id = parsedCategoryId;
    }

    if (category !== undefined && String(category).trim() !== '' && String(category).toLowerCase() !== 'all') {
      filters.category = category;
    }

    if (available !== undefined) {
      if (available !== 'true' && available !== 'false') {
        return next(new AppError('available query parameter must be true or false', 400));
      }
      filters.available = available === 'true';
    }

    if (search !== undefined && String(search).trim() !== '') {
      filters.search = search;
    }

    const foods = foodModel.findAll(filters);
    return res.status(200).json({
      success: true,
      count: foods.length,
      data: foods
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/foods/:id - Retrieve a single food item by ID.
 */
function getFoodById(req, res, next) {
  try {
    const food = foodModel.findById(req.parsedId);
    if (!food) {
      return next(new AppError('Food item not found', 404));
    }
    return res.status(200).json({
      success: true,
      data: food
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/foods - Add a new food item.
 */
function createFood(req, res, next) {
  try {
    const { category_id } = req.body;
    const category = categoryModel.findById(Number(category_id));
    if (!category) {
      return next(new AppError('Referenced category_id does not exist', 404));
    }

    const created = foodModel.create(req.body);
    return res.status(201).json({
      success: true,
      message: 'Food item created successfully',
      data: created
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/foods/:id - Edit an existing food item.
 */
function updateFood(req, res, next) {
  try {
    const id = req.parsedId;
    const existing = foodModel.findById(id);
    if (!existing) {
      return next(new AppError('Food item not found', 404));
    }

    if (req.body.category_id !== undefined) {
      const category = categoryModel.findById(Number(req.body.category_id));
      if (!category) {
        return next(new AppError('Referenced category_id does not exist', 404));
      }
    }

    const updated = foodModel.update(id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Food item updated successfully',
      data: updated
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/foods/:id/price - Update only the price of a food item.
 */
function updateFoodPrice(req, res, next) {
  try {
    const updated = foodModel.updatePrice(req.parsedId, req.body.price);
    if (!updated) {
      return next(new AppError('Food item not found', 404));
    }

    return res.status(200).json({
      success: true,
      message: 'Food price updated successfully',
      data: updated
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/foods/:id/availability - Set or toggle food item availability.
 */
function updateFoodAvailability(req, res, next) {
  try {
    const updated = foodModel.updateAvailability(req.parsedId, req.body?.availability);
    if (!updated) {
      return next(new AppError('Food item not found', 404));
    }

    return res.status(200).json({
      success: true,
      message: `Food item marked ${updated.availability ? 'available' : 'unavailable'}`,
      data: updated
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/foods/:id - Delete a food item.
 */
function deleteFood(req, res, next) {
  try {
    const deleted = foodModel.remove(req.parsedId);
    if (!deleted) {
      return next(new AppError('Food item not found', 404));
    }

    return res.status(200).json({
      success: true,
      message: 'Food item deleted successfully'
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getFoods,
  getFoodById,
  createFood,
  updateFood,
  updateFoodPrice,
  updateFoodAvailability,
  deleteFood
};
