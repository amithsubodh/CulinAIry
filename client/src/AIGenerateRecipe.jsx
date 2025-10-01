import React, { useState } from "react";
import axios from "axios";

export default function AIGenerateRecipe() {
  const [ingredients, setIngredients] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recipe, setRecipe] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setRecipe(null);
    try {
      const response = await axios.post("http://localhost:5000/api/ai/generate-recipe", {
        ingredients: ingredients.split(",").map((i) => i.trim()),
      });
      setRecipe(response.data.recipe);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate recipe");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdf6ee] flex flex-col items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-md p-8 max-w-xl w-full">
        <h1 className="text-3xl font-bold mb-6 text-center">AI Recipe Generator</h1>
        <form onSubmit={handleSubmit} className="mb-6">
          <label className="block mb-2 text-gray-700 font-semibold">
            Enter ingredients (comma separated):
          </label>
          <input
            type="text"
            value={ingredients}
            onChange={(e) => setIngredients(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="e.g. chicken, rice, tomato"
            required
          />
          <button
            type="submit"
            className="w-full py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors font-semibold"
            disabled={loading}
          >
            {loading ? "Generating..." : "Generate Recipe"}
          </button>
        </form>
        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">{error}</div>}
        {recipe && (
          <div className="mt-6">
            <h2 className="text-2xl font-bold mb-2">{recipe.title}</h2>
            <div className="mb-2">
              <span className="font-semibold">Ingredients:</span>
              <ul className="list-disc list-inside">
                {recipe.ingredients.map((ing, idx) => (
                  <li key={idx}>{ing}</li>
                ))}
              </ul>
            </div>
            <div>
              <span className="font-semibold">Instructions:</span>
              <ol className="list-decimal list-inside">
                {recipe.instructions.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 