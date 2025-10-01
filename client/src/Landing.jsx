import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

export default function Landing() {
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchRecipes = async (query = "") => {
    setLoading(true);
    setError(null);
    try {
      const url = query
        ? `http://localhost:5000/api/recipes?search=${encodeURIComponent(
            query
          )}`
        : "http://localhost:5000/api/recipes";
      const response = await axios.get(url);
      // Only take the first 3 recipes
      setRecipes((response.data.recipes || []).slice(0, 3));
    } catch {
      setError("Failed to fetch recipes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);
    // If search is cleared, fetch original recipes
    if (!value.trim()) {
      fetchRecipes();
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (search.trim()) {
      fetchRecipes(search);
    } else {
      fetchRecipes();
    }
  };

  return (
    <div className="min-h-screen bg-[#fdf6ee] pb-12">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 pt-12">
        <h1 className="text-5xl md:text-6xl font-light text-center mb-4">
          Find Your Recipes
        </h1>
        <p className="text-2xl text-center mb-10">Discover your recipes</p>
        <form
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
          onSubmit={handleSearchSubmit}
        >
          <input
            type="text"
            placeholder="search for recipe"
            className="w-full sm:w-96 px-6 py-3 rounded-full border-2 border-orange-300 focus:outline-none focus:border-orange-400 text-lg bg-white placeholder-gray-400 shadow-md"
            value={search}
            onChange={handleSearchChange}
          />
          {/* <button
            type="button"
            className="px-8 py-3 rounded-full bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold text-lg hover:from-green-600 hover:to-green-700 shadow-lg transition-all"
            onClick={() => navigate("/ai-generate")}
          >
            AI Generate Recipe
          </button> */}
        </form>

        {loading ? (
          <div className="text-center p-4">Loading...</div>
        ) : error ? (
          <div className="text-center p-4 text-red-500">{error}</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mb-8">
            {recipes.map((recipe) => (
              <div
                key={recipe._id}
                className="bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col cursor-pointer transform hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 border border-gray-100"
              >
                <div className="relative">
                  <img
                    src={recipe.imageUrl}
                    alt={recipe.title}
                    className="h-48 w-full object-cover"
                  />
                  <div className="absolute top-2 right-2 bg-white/80 rounded-full px-3 py-1 text-xs font-semibold text-gray-700 shadow">
                    {recipe.category}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-2">{recipe.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    {recipe.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-center">
          <Link
            to="/recipes"
            className="inline-block px-8 py-3 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold text-lg hover:from-orange-600 hover:to-orange-700 shadow-lg transition-all"
          >
            View All Recipes
          </Link>
          {/* <Link
            to="/ai-generate"
            className="inline-block px-8 py-3 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold text-lg hover:from-blue-600 hover:to-blue-700 shadow-lg transition-all ml-4"
          >
            AI Generate Recipe
          </Link> */}
        </div>
      </div>
    </div>
  );
}
