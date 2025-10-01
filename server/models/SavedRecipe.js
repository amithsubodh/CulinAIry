const mongoose = require("mongoose");

const savedRecipeSchema = new mongoose.Schema({
  // For local recipes, this will be the reference to the Recipe model
  recipe: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recipe'
  },
  // For Spoonacular recipes, these fields will store the recipe data directly
  title: String,
  description: String,
  imageUrl: String,
  category: String,
  cuisine: String,
  difficulty: String,
  servings: Number,
  prepTime: Number,
  cookingTime: Number,
  totalTime: Number,
  ingredients: [String],
  instructions: [String],
  // Source of the recipe ('local' or 'spoonacular')
  source: {
    type: String,
    enum: ['local', 'spoonacular'],
    required: true
  },
  // Original ID from Spoonacular (for Spoonacular recipes)
  originalId: String,
  savedAt: {
    type: Date,
    default: Date.now
  }
});

// Validate that either recipe reference or full recipe data is provided
savedRecipeSchema.pre('save', function(next) {
  if (this.source === 'local' && !this.recipe) {
    next(new Error('Recipe reference is required for local recipes'));
  } else if (this.source === 'spoonacular' && !this.title) {
    next(new Error('Recipe data is required for Spoonacular recipes'));
  }
  next();
});

module.exports = mongoose.model("SavedRecipe", savedRecipeSchema); 