const express = require('express');
const foodController = require('../controllers/foodController');
const {
  validateIdParam,
  validateFoodPayload,
  validatePricePayload,
  validateAvailabilityPayload
} = require('../middleware/validate');

const router = express.Router();

router.get('/', foodController.getFoods);
router.get('/:id', validateIdParam, foodController.getFoodById);
router.post('/', validateFoodPayload(false), foodController.createFood);
router.put('/:id', validateIdParam, validateFoodPayload(true), foodController.updateFood);
router.patch('/:id/price', validateIdParam, validatePricePayload, foodController.updateFoodPrice);
router.patch('/:id/availability', validateIdParam, validateAvailabilityPayload, foodController.updateFoodAvailability);
router.delete('/:id', validateIdParam, foodController.deleteFood);

module.exports = router;
