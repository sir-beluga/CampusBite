const express = require('express');
const categoryController = require('../controllers/categoryController');
const { validateIdParam, validateCategoryPayload } = require('../middleware/validate');

const router = express.Router();

router.get('/', categoryController.getCategories);
router.get('/:id', validateIdParam, categoryController.getCategoryById);
router.post('/', validateCategoryPayload(false), categoryController.createCategory);
router.put('/:id', validateIdParam, validateCategoryPayload(true), categoryController.updateCategory);
router.delete('/:id', validateIdParam, categoryController.deleteCategory);

module.exports = router;
