const { AppError } = require('./errorHandler');

/**
 * Validate that a route :id parameter is a positive integer.
 */
function validateIdParam(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return next(new AppError('Invalid ID parameter; must be a positive integer', 400));
  }
  req.parsedId = id;
  return next();
}

/**
 * Validate category create/update request body.
 * @param {boolean} isUpdate
 */
function validateCategoryPayload(isUpdate = false) {
  return (req, res, next) => {
    const body = req.body || {};
    const errors = [];

    if (!isUpdate || body.category_name !== undefined) {
      if (typeof body.category_name !== 'string' || body.category_name.trim().length === 0) {
        errors.push('category_name is required and must be a non-empty string');
      } else if (body.category_name.trim().length > 50) {
        errors.push('category_name must be 50 characters or fewer');
      }
    }

    if (body.description !== undefined && typeof body.description !== 'string') {
      errors.push('description must be a string');
    }

    if (isUpdate && body.category_name === undefined && body.description === undefined) {
      errors.push('Provide at least one field to update (category_name or description)');
    }

    if (errors.length > 0) {
      return next(new AppError('Validation failed', 400, errors));
    }

    return next();
  };
}

/**
 * Validate food item create/update request body.
 * @param {boolean} isUpdate
 */
function validateFoodPayload(isUpdate = false) {
  return (req, res, next) => {
    const body = req.body || {};
    const errors = [];

    if (!isUpdate || body.food_name !== undefined) {
      if (typeof body.food_name !== 'string' || body.food_name.trim().length === 0) {
        errors.push('food_name is required and must be a non-empty string');
      } else if (body.food_name.trim().length > 80) {
        errors.push('food_name must be 80 characters or fewer');
      }
    }

    if (!isUpdate || body.category_id !== undefined) {
      const categoryId = Number(body.category_id);
      if (!Number.isInteger(categoryId) || categoryId <= 0) {
        errors.push('category_id is required and must be a positive integer');
      }
    }

    if (!isUpdate || body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price <= 0) {
        errors.push('price is required and must be a positive number');
      }
    }

    if (body.description !== undefined && typeof body.description !== 'string') {
      errors.push('description must be a string');
    }

    if (body.image !== undefined && typeof body.image !== 'string') {
      errors.push('image must be a string');
    }

    if (body.prep_time !== undefined && typeof body.prep_time !== 'string') {
      errors.push('prep_time must be a string');
    }

    if (body.availability !== undefined && typeof body.availability !== 'boolean') {
      errors.push('availability must be a boolean');
    }

    if (isUpdate) {
      const updatableKeys = [
        'food_name',
        'category_id',
        'price',
        'description',
        'image',
        'prep_time',
        'availability'
      ];
      const hasAnyField = updatableKeys.some((key) => body[key] !== undefined);
      if (!hasAnyField) {
        errors.push('Provide at least one field to update');
      }
    }

    if (errors.length > 0) {
      return next(new AppError('Validation failed', 400, errors));
    }

    return next();
  };
}

/**
 * Validate PATCH /api/foods/:id/price request body.
 */
function validatePricePayload(req, res, next) {
  const { price } = req.body || {};
  const numericPrice = Number(price);

  if (price === undefined || !Number.isFinite(numericPrice) || numericPrice <= 0) {
    return next(new AppError('price is required and must be a positive number', 400));
  }

  return next();
}

/**
 * Validate PATCH /api/foods/:id/availability request body.
 */
function validateAvailabilityPayload(req, res, next) {
  const { availability } = req.body || {};
  if (availability !== undefined && typeof availability !== 'boolean') {
    return next(new AppError('availability must be a boolean when provided', 400));
  }
  return next();
}

module.exports = {
  validateIdParam,
  validateCategoryPayload,
  validateFoodPayload,
  validatePricePayload,
  validateAvailabilityPayload
};
