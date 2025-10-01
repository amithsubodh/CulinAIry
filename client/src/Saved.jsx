import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";

const initialRecipeState = {
  title: "",
  imageUrl: "",
  description: "",
  ingredients: "",
  instructions: "",
  cookingTime: "",
  prepTime: "",
  totalTime: "",
  difficulty: "Easy",
  servings: "",
  category: "Dinner",
  cuisine: "Italian",
};

function SavedContent() {
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState(initialRecipeState);
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);
  const [view, setView] = useState("saved"); // 'saved' or 'form'
  const navigate = useNavigate();

  useEffect(() => {
    if (view === "saved") {
      fetchSavedRecipes();
    }
    // eslint-disable-next-line
  }, [view]);

  const fetchSavedRecipes = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:5000/api/recipes/saved-recipes");
      if (!response.data) {
        throw new Error("No data received from server");
      }
      const validRecipes = Array.isArray(response.data)
        ? response.data.filter(recipe => recipe && typeof recipe === 'object' && recipe._id && recipe.title)
        : [];
      setSavedRecipes(validRecipes);
      setError(null);
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "Failed to fetch saved recipes";
      setError(errorMessage);
      console.error("Error fetching saved recipes:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUnsave = async (recipeId, e) => {
    e.stopPropagation();
    try {
      await axios.post("http://localhost:5000/api/recipes/unsave-recipe", { recipeId });
      setSavedRecipes(prevRecipes => prevRecipes.filter(r => r._id !== recipeId));
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "Failed to unsave recipe";
      setError(errorMessage);
      console.error("Error unsaving recipe:", err);
    }
  };

  // --- Add New Recipe Form Logic ---
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    try {
      // Prepare payload
      const payload = {
        ...form,
        ingredients: form.ingredients.split(",").map((i) => i.trim()),
        instructions: form.instructions
          .split(".")
          .map((i) => i.trim())
          .filter(Boolean),
        cookingTime: Number(form.cookingTime),
        prepTime: Number(form.prepTime),
        totalTime: Number(form.totalTime),
        servings: Number(form.servings),
      };
      await axios.post("http://localhost:5000/api/recipes", payload);
      setFormSuccess("Recipe saved successfully!");
      setForm(initialRecipeState);
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || "Failed to save recipe");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fdf6ee] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading saved recipes...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#fdf6ee] flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-lg w-full text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchSavedRecipes}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fdf6ee] pb-12">
      <div className="max-w-5xl mx-auto px-4 pt-12">
        {/* Toggle Buttons */}
        <div className="flex justify-center gap-4 mb-8">
          <button
            onClick={() => setView("saved")}
            className={`px-6 py-3 rounded-md transition-colors ${
              view === "saved"
                ? "bg-green-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            View Saved Recipes
          </button>
          <button
            onClick={() => setView("form")}
            className={`px-6 py-3 rounded-md transition-colors ${
              view === "form"
                ? "bg-green-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Save Recipes
          </button>
        </div>

        {/* Add New Recipe Form */}
        {view === "form" && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4">Add New Recipe</h2>
            {formSuccess && (
              <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md">
                {formSuccess}
              </div>
            )}
            {formError && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
                {formError}
              </div>
            )}
            <form onSubmit={handleFormSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-700 mb-2">Recipe Title</label>
                  <input
                    type="text"
                    name="title"
                    placeholder="Enter recipe title"
                    value={form.title}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Image URL</label>
                  <input
                    type="text"
                    name="imageUrl"
                    placeholder="Enter image URL"
                    value={form.imageUrl}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Description</label>
                  <input
                    type="text"
                    name="description"
                    placeholder="Enter description"
                    value={form.description}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Ingredients (comma separated)</label>
                  <input
                    type="text"
                    name="ingredients"
                    placeholder="e.g. Flour, Water, Salt"
                    value={form.ingredients}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Instructions (separate steps with a period)</label>
                  <input
                    type="text"
                    name="instructions"
                    placeholder="e.g. Mix. Bake. Serve."
                    value={form.instructions}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Cooking Time (minutes)</label>
                  <input
                    type="number"
                    name="cookingTime"
                    placeholder="e.g. 30"
                    value={form.cookingTime}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Prep Time (minutes)</label>
                  <input
                    type="number"
                    name="prepTime"
                    placeholder="e.g. 10"
                    value={form.prepTime}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Total Time (minutes)</label>
                  <input
                    type="number"
                    name="totalTime"
                    placeholder="e.g. 40"
                    value={form.totalTime}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Difficulty</label>
                  <select
                    name="difficulty"
                    value={form.difficulty}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Servings</label>
                  <input
                    type="number"
                    name="servings"
                    placeholder="e.g. 2"
                    value={form.servings}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Category</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Dinner">Dinner</option>
                    <option value="Dessert">Dessert</option>
                    <option value="Snack">Snack</option>
                    <option value="Beverage">Beverage</option>
                    <option value="Appetizer">Appetizer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Cuisine</label>
                  <select
                    name="cuisine"
                    value={form.cuisine}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  >
                    <option value="Italian">Italian</option>
                    <option value="Indian">Indian</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Mexican">Mexican</option>
                    <option value="American">American</option>
                    <option value="Japanese">Japanese</option>
                    <option value="Thai">Thai</option>
                    <option value="Mediterranean">Mediterranean</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                Save Recipe
              </button>
            </form>
          </div>
        )}

        {/* Saved Recipes List */}
        {view === "saved" && (
          <>
            <h1 className="text-5xl md:text-6xl font-light text-center mb-8">
              Saved Recipes
            </h1>
            {savedRecipes.length === 0 ? (
              <div className="text-center text-gray-500">No saved recipes found</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                {savedRecipes.map((recipe) => {
                  if (!recipe || !recipe._id || !recipe.title) {
                    return null;
                  }
                  return (
                    <div
                      key={recipe._id}
                      className="bg-white rounded-3xl overflow-hidden flex flex-col cursor-pointer border border-gray-100 hover:shadow-lg transition-shadow"
                      onClick={() => navigate(`/recipes/${recipe._id}`, { state: { recipe } })}
                    >
                      <div className="relative">
                        <img
                          src={recipe.imageUrl || "https://via.placeholder.com/400x300?text=No+Image"}
                          alt={recipe.title}
                          className="h-48 w-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://via.placeholder.com/400x300?text=No+Image";
                          }}
                        />
                        {recipe.category && (
                          <div className="absolute top-2 right-2 bg-white/80 rounded-full px-3 py-1 text-xs font-semibold text-gray-700">
                            {recipe.category}
                          </div>
                        )}
                        {recipe.source === 'spoonacular' && (
                          <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                            External
                          </div>
                        )}
                        <button
                          onClick={(e) => handleUnsave(recipe._id, e)}
                          className="absolute top-2 left-2 p-2 rounded-full bg-white/80 text-gray-700 hover:bg-red-500 hover:text-white transition-colors"
                          title="Unsave recipe"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <h2 className="font-bold text-xl mb-2 text-gray-900 truncate">
                          {recipe.title}
                        </h2>
                        <p className="text-gray-500 text-sm mb-4 flex-1">
                          {recipe.description?.slice(0, 60)}
                          {recipe.description && recipe.description.length > 60
                            ? "..."
                            : ""}
                        </p>
                        <div className="flex items-center justify-between mt-auto">
                          {recipe.totalTime && (
                            <span className="inline-flex items-center gap-1 text-gray-600 text-xs bg-gray-100 rounded-full px-3 py-1">
                              <svg
                                className="w-4 h-4 text-orange-400"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M12 8v4l3 3"
                                />
                              </svg>
                              {recipe.totalTime} mins
                            </span>
                          )}
                          {recipe.difficulty && (
                            <span className="inline-flex items-center gap-1 text-gray-600 text-xs bg-gray-100 rounded-full px-3 py-1">
                              <svg
                                className="w-4 h-4 text-blue-400"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                              >
                                <circle cx="12" cy="12" r="10" />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M12 6v6l4 2"
                                />
                              </svg>
                              {recipe.difficulty}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function Saved() {
  return (
    <ErrorBoundary>
      <SavedContent />
    </ErrorBoundary>
  );
}
