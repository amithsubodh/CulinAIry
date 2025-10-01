const express = require("express");
const router = express.Router();
const {
  getAllRecipes,
  getRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  addReview,
  getRecipesByCategory,
  getRecipesByCuisine,
  getSavedRecipes,
  saveRecipe,
  unsaveRecipe,
  searchRecipes,
  searchAllRecipes
} = require("../controllers/recipeController");

// Recipe routes
router.get("/", getAllRecipes);
router.get("/search", searchRecipes);
router.get("/searchAll", searchAllRecipes);
router.get("/saved-recipes", getSavedRecipes);
router.get("/:id", getRecipe);
router.post("/", createRecipe);
router.put("/:id", updateRecipe);
router.delete("/:id", deleteRecipe);

// New routes
router.post("/:id/reviews", addReview);
router.get("/category/:category", getRecipesByCategory);
router.get("/cuisine/:cuisine", getRecipesByCuisine);

// Saved recipes routes
router.post("/save-recipe", saveRecipe);
router.post("/unsave-recipe", unsaveRecipe);

module.exports = router;
