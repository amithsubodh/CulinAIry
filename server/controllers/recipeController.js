const Recipe = require("../models/Recipe");
const SavedRecipe = require("../models/SavedRecipe");
const axios = require("axios");

// Get all recipes with pagination and filters
const getAllRecipes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};

    // Search query
    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    // Category filter
    if (req.query.category) {
      filter.category = req.query.category;
    }

    // Cuisine filter
    if (req.query.cuisine) {
      filter.cuisine = req.query.cuisine;
    }

    // Difficulty filter
    if (req.query.difficulty) {
      filter.difficulty = req.query.difficulty;
    }

    // Time range filter
    if (req.query.maxTime) {
      filter.totalTime = { $lte: parseInt(req.query.maxTime) };
    }

    // Rating filter
    if (req.query.minRating) {
      filter.rating = { $gte: parseFloat(req.query.minRating) };
    }

    // Execute query with pagination
    const recipes = await Recipe.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Get total count for pagination
    const total = await Recipe.countDocuments(filter);

    res.status(200).json({
      recipes,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalRecipes: total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single recipe
const getRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }
    res.status(200).json(recipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create new recipe
const createRecipe = async (req, res) => {
  try {
    const recipe = new Recipe(req.body);
    const savedRecipe = await recipe.save();
    res.status(201).json(savedRecipe);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update recipe
const updateRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }
    res.status(200).json(recipe);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete recipe
const deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findByIdAndDelete(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }
    res.status(200).json({ message: "Recipe deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add review to recipe
const addReview = async (req, res) => {
  try {
    const { user, rating, comment } = req.body;
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    recipe.reviews.push({ user, rating, comment });

    // Update average rating
    const totalRating = recipe.reviews.reduce(
      (sum, review) => sum + review.rating,
      0
    );
    recipe.rating = totalRating / recipe.reviews.length;

    await recipe.save();
    res.status(200).json(recipe);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get recipes by category
const getRecipesByCategory = async (req, res) => {
  try {
    const recipes = await Recipe.find({ category: req.params.category }).sort({
      rating: -1,
    });
    res.status(200).json(recipes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get recipes by cuisine
const getRecipesByCuisine = async (req, res) => {
  try {
    const recipes = await Recipe.find({ cuisine: req.params.cuisine }).sort({
      rating: -1,
    });
    res.status(200).json(recipes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get saved recipes
const getSavedRecipes = async (req, res) => {
  try {
    const savedRecipes = await SavedRecipe.find().populate('recipe').sort({ savedAt: -1 });
    // Map to return full recipe data for local, and the SavedRecipe itself for Spoonacular
    const result = savedRecipes.map(sr => {
      if (sr.source === 'local' && sr.recipe) {
        // Merge SavedRecipe fields with populated recipe fields
        return {
          ...sr.recipe.toObject(),
          source: 'local',
          savedId: sr._id, // Optionally keep the SavedRecipe _id
        };
      } else {
        // For Spoonacular, all data is in the SavedRecipe itself
        return sr.toObject();
      }
    });
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Save a recipe
const saveRecipe = async (req, res) => {
  try {
    const { recipeId } = req.body;
    if (!recipeId) {
      return res.status(400).json({ message: "Recipe ID is required" });
    }
    // Check if it's a Spoonacular recipe
    if (recipeId.startsWith('spoonacular-')) {
      const spoonacularId = recipeId.replace('spoonacular-', '');
      // Check if recipe is already saved
      const existingSaved = await SavedRecipe.findOne({ 
        originalId: spoonacularId,
        source: 'spoonacular'
      });
      if (existingSaved) {
        return res.status(400).json({ message: "Recipe already saved" });
      }
      // Fetch recipe details from Spoonacular
      const response = await axios.get(
        `https://api.spoonacular.com/recipes/${spoonacularId}/information`,
        {
          params: {
            apiKey: process.env.SPOONACULAR_API_KEY
          }
        }
      );
      const spoonacularRecipe = response.data;
      // Create new saved recipe directly in SavedRecipe collection
      const savedRecipe = new SavedRecipe({
        title: spoonacularRecipe.title,
        description: spoonacularRecipe.summary?.replace(/<[^>]*>/g, ''),
        imageUrl: spoonacularRecipe.image,
        category: spoonacularRecipe.dishTypes?.[0] || 'Dinner',
        cuisine: spoonacularRecipe.cuisines?.[0] || 'Other',
        difficulty: spoonacularRecipe.readyInMinutes <= 30 ? 'Easy' : 
                   spoonacularRecipe.readyInMinutes >= 60 ? 'Hard' : 'Medium',
        servings: spoonacularRecipe.servings,
        prepTime: spoonacularRecipe.preparationMinutes || 0,
        cookingTime: spoonacularRecipe.cookingMinutes || 0,
        totalTime: spoonacularRecipe.readyInMinutes,
        ingredients: spoonacularRecipe.extendedIngredients?.map(ing => 
          `${ing.amount} ${ing.unit} ${ing.originalName}`
        ) || [],
        instructions: spoonacularRecipe.analyzedInstructions?.[0]?.steps?.map(
          step => step.step
        ) || [],
        source: 'spoonacular',
        originalId: spoonacularId
      });
      await savedRecipe.save();
      return res.status(200).json({ message: "Recipe saved successfully" });
    }
    // Handle local recipe
    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }
    // Check if recipe is already saved
    const existingSaved = await SavedRecipe.findOne({ 
      recipe: recipeId,
      source: 'local'
    });
    if (existingSaved) {
      return res.status(400).json({ message: "Recipe already saved" });
    }
    // Create new saved recipe
    const savedRecipe = new SavedRecipe({ 
      recipe: recipeId,
      source: 'local'
    });
    await savedRecipe.save();
    res.status(200).json({ message: "Recipe saved successfully" });
  } catch (error) {
    console.error("Error saving recipe:", error);
    res.status(400).json({ 
      message: "Failed to save recipe",
      error: error.message 
    });
  }
};

// Unsave a recipe
const unsaveRecipe = async (req, res) => {
  try {
    const { recipeId } = req.body;
    if (!recipeId) {
      return res.status(400).json({ message: "Recipe ID is required" });
    }

    // Try to unsave by SavedRecipe _id first
    let deleted = await SavedRecipe.findByIdAndDelete(recipeId);

    // If not found, try the old logic
    if (!deleted) {
      if (recipeId.startsWith('spoonacular-')) {
        const spoonacularId = recipeId.replace('spoonacular-', '');
        deleted = await SavedRecipe.findOneAndDelete({ 
          originalId: spoonacularId,
          source: 'spoonacular'
        });
      } else {
        deleted = await SavedRecipe.findOneAndDelete({ recipe: recipeId });
      }
    }

    if (!deleted) {
      return res.status(404).json({ message: "Saved recipe not found" });
    }

    res.status(200).json({ message: "Recipe unsaved successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Search recipes
const searchRecipes = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).json({ message: "Search query is required" });
    }

    const recipes = await Recipe.find({
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { ingredients: { $regex: query, $options: 'i' } }
      ]
    }).sort({ rating: -1 });

    res.status(200).json({ recipes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Search recipes from both Spoonacular and Tasty
const searchAllRecipes = async (req, res) => {
    try {
        const { query, number = 10 } = req.query;
        if (!query) {
            return res.status(400).json({ message: 'Search query is required' });
        }

        // Prepare requests to both APIs
        const spoonacularPromise = axios.get(`${req.protocol}://${req.get('host')}/api/spoonacular/search`, {
            params: { query, number }
        });
        const tastyPromise = axios.get(`${req.protocol}://${req.get('host')}/api/tasty/search`, {
            params: { query, size: number }
        });

        // Run both in parallel
        const [spoonacularRes, tastyRes] = await Promise.all([spoonacularPromise, tastyPromise]);

        // Merge results (simple concat, can be improved)
        res.json({
            spoonacular: spoonacularRes.data,
            tasty: tastyRes.data
        });
    } catch (error) {
        console.error('Error searching both APIs:', error.message);
        res.status(500).json({
            message: 'Error searching both APIs',
            error: error.message
        });
    }
};

module.exports = {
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
  searchAllRecipes,
};
