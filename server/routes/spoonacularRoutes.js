const express = require('express');
const router = express.Router();
const { searchRecipes, getRecipeById } = require('../controllers/spoonacularController');

// Search recipes
router.get('/search', searchRecipes);

// Get recipe by ID
router.get('/recipe/:id', getRecipeById);

module.exports = router; 