import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Recipes() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [savedRecipes, setSavedRecipes] = useState(new Set());
  const [saveError, setSaveError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/recipes?limit=100");
        setRecipes(response.data.recipes || []);
      } catch {
        setError("Failed to fetch recipes");
      } finally {
        setLoading(false);
      }
    };
    fetchRecipes();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setError(null);

    try {
      // First, search in local database
      const localResponse = await axios.get(`http://localhost:5000/api/recipes/search?query=${searchQuery}`);
      const localRecipes = localResponse.data.recipes || [];

      // Then, search in Spoonacular API
      const spoonacularResponse = await axios.get(`http://localhost:5000/api/spoonacular/search?query=${searchQuery}`);
      const spoonacularRecipes = spoonacularResponse.data.results || [];

      // Combine and format results
      const formattedSpoonacularRecipes = spoonacularRecipes.map(recipe => ({
        _id: `spoonacular-${recipe.id}`,
        title: recipe.title,
        description: recipe.summary?.replace(/<[^>]*>/g, '').slice(0, 150) + '...',
        imageUrl: recipe.image,
        totalTime: recipe.readyInMinutes,
        difficulty: recipe.dishTypes?.[0] || 'Medium',
        category: recipe.dishTypes?.[0] || 'Main Course',
        source: 'spoonacular'
      }));

      setSearchResults([...localRecipes, ...formattedSpoonacularRecipes]);
    } catch (error) {
      setError("Failed to search recipes");
      console.error("Search error:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSaveRecipe = async (recipeId) => {
    try {
      if (!recipeId) {
        console.error("No recipe ID provided");
        return;
      }

      const response = await axios.post("http://localhost:5000/api/recipes/save-recipe", {
        recipeId: recipeId
      });

      if (response.data.message === "Recipe already saved") {
        console.log("Recipe is already saved");
        return;
      }

      // Update the saved state for the recipe
      setRecipes(recipes.map(recipe => 
        recipe._id === recipeId 
          ? { ...recipe, isSaved: true }
          : recipe
      ));
    } catch (error) {
      console.error("Error saving recipe:", error.response?.data?.message || error.message);
    }
  };

  const displayRecipes = searchQuery ? searchResults : recipes;

  if (loading) return <div className="text-center p-4">Loading...</div>;
  if (error) return <div className="text-center p-4 text-red-500">Error: {error}</div>;

  return (
    <div className="min-h-screen bg-[#fdf6ee] pb-12">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 pt-12">
        <h1 className="text-5xl md:text-6xl font-light text-center mb-8">
          Recipes
        </h1>
        
        {/* Search Form */}
        <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8">
          <div className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for recipes..."
              className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:bg-blue-300"
            >
              {isSearching ? "Searching..." : "Search"}
            </button>
          </div>
        </form>

        {saveError && (
          <div className="text-center text-red-500 mb-4">{saveError}</div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {displayRecipes.map((recipe) => (
            <div
              key={recipe._id}
              className="bg-white rounded-3xl overflow-hidden flex flex-col cursor-pointer border border-gray-100"
              onClick={() => navigate(`/recipes/${recipe._id}`)}
            >
              <div className="relative">
                <img
                  src={recipe.imageUrl}
                  alt={recipe.title}
                  className="h-48 w-full object-cover rounded-t-3xl"
                />
                <div className="absolute top-2 right-2 bg-white/80 rounded-full px-3 py-1 text-xs font-semibold text-gray-700">
                  {recipe.category}
                </div>
                {recipe.source === 'spoonacular' && (
                  <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                    External
                  </div>
                )}
                <button
                  onClick={(e) => handleSaveRecipe(recipe._id)}
                  disabled={savedRecipes.has(recipe._id)}
                  className={`absolute top-2 ${recipe.source === 'spoonacular' ? 'left-16' : 'left-2'} p-2 rounded-full transition-colors border-2 border-white focus:outline-none ${
                    savedRecipes.has(recipe._id)
                      ? "bg-green-500 text-white cursor-not-allowed"
                      : "bg-white/80 text-gray-700 hover:bg-green-500 hover:text-white"
                  }`}
                  title={savedRecipes.has(recipe._id) ? "Recipe saved" : "Save recipe"}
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
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
