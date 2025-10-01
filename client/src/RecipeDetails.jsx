import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

export default function RecipeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [recipe, setRecipe] = useState(location.state?.recipe || null);
  const [loading, setLoading] = useState(!location.state?.recipe);
  const [error, setError] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    if (recipe) {
      setLoading(false);
      return;
    }
    const fetchRecipe = async () => {
      try {
        if (id.startsWith('spoonacular-')) {
          const spoonacularId = id.replace('spoonacular-', '');
          const response = await axios.get(
            `http://localhost:5000/api/spoonacular/recipe/${spoonacularId}`
          );
          const spoonacularRecipe = response.data;
          setRecipe({
            _id: id,
            title: spoonacularRecipe.title,
            description: spoonacularRecipe.summary?.replace(/<[^>]*>/g, ''),
            imageUrl: spoonacularRecipe.image,
            category: spoonacularRecipe.dishTypes?.[0] || 'Main Course',
            cuisine: spoonacularRecipe.cuisines?.[0] || 'International',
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
            source: 'spoonacular'
          });
        } else {
          const response = await axios.get(
            `http://localhost:5000/api/recipes/${id}`
          );
          setRecipe(response.data);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchRecipe();
  }, [id]);

  useEffect(() => {
    const checkIfSaved = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/recipes/saved-recipes`);
        const savedRecipes = response.data;
        if (id.startsWith('spoonacular-')) {
          const spoonacularId = id.replace('spoonacular-', '');
          setIsSaved(savedRecipes.some(r => r.source === 'spoonacular' && r.originalId === spoonacularId));
        } else {
          setIsSaved(savedRecipes.some(r => r._id === id));
        }
      } catch (err) {
        console.error('Error checking saved status:', err);
      }
    };
    checkIfSaved();
  }, [id]);

  const handleSaveRecipe = async () => {
    try {
      let recipeIdToSend = id;
      if (recipe && recipe.source === 'spoonacular' && !id.startsWith('spoonacular-')) {
        recipeIdToSend = `spoonacular-${recipe.originalId || recipe._id}`;
      }
      await axios.post("http://localhost:5000/api/recipes/save-recipe", { recipeId: recipeIdToSend });
      setIsSaved(true);
      setSaveError(null);
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to update save status";
      if (msg === "Recipe already saved") {
        setIsSaved(true);
        setSaveError(null);
      } else {
        setSaveError(msg);
      }
    }
  };

  const handleUnsaveRecipe = async () => {
    try {
      let recipeIdToSend = id;
      if (recipe && recipe.source === 'spoonacular' && !id.startsWith('spoonacular-')) {
        recipeIdToSend = `spoonacular-${recipe.originalId || recipe._id}`;
      }
      await axios.post("http://localhost:5000/api/recipes/unsave-recipe", { recipeId: recipeIdToSend });
      setIsSaved(false);
      setSaveError(null);
    } catch (error) {
      setSaveError(error.response?.data?.message || "Failed to update save status");
    }
  };

  if (loading) return <div className="text-center p-4">Loading...</div>;
  if (error) return <div className="text-center p-4 text-red-500">Error: {error}</div>;
  if (!recipe) return <div className="text-center p-4">Recipe not found.</div>;

  return (
    <div className="min-h-screen bg-[#fdf6ee] pb-12">
      <div className="max-w-3xl mx-auto px-4 pt-12">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => navigate(-1)}
            className="text-gray-600 hover:text-gray-800"
          >
            ← Back
          </button>
          <button
            onClick={isSaved ? handleUnsaveRecipe : handleSaveRecipe}
            className={`px-4 py-2 rounded-full transition-colors ${
              isSaved
                ? "bg-green-500 text-white"
                : "bg-white text-gray-700 hover:bg-green-500 hover:text-white"
            }`}
          >
            {isSaved ? "Saved" : "Save Recipe"}
          </button>
        </div>

        {saveError && (
          <div className="text-center text-red-500 mb-4">{saveError}</div>
        )}

        <h1 className="text-4xl font-bold mb-4 text-center">{recipe.title}</h1>
        <img
          src={recipe.imageUrl}
          alt={recipe.title}
          className="w-full h-64 object-cover rounded-lg mb-6"
        />
        <div className="mb-4 text-lg text-gray-700">{recipe.description}</div>
        <div className="mb-4">
          <span className="font-semibold">Category:</span> {recipe.category} |{" "}
          <span className="font-semibold">Cuisine:</span> {recipe.cuisine}
        </div>
        <div className="mb-4">
          <span className="font-semibold">Difficulty:</span> {recipe.difficulty}{" "}
          | <span className="font-semibold">Servings:</span> {recipe.servings}
        </div>
        <div className="mb-4">
          <span className="font-semibold">Prep Time:</span> {recipe.prepTime}{" "}
          mins | <span className="font-semibold">Cooking Time:</span>{" "}
          {recipe.cookingTime} mins |{" "}
          <span className="font-semibold">Total Time:</span> {recipe.totalTime}{" "}
          mins
        </div>
        <div className="mb-4">
          <span className="font-semibold">Ingredients:</span>
          <ul className="list-disc list-inside ml-4">
            {recipe.ingredients &&
              recipe.ingredients.map((ing, idx) => <li key={idx}>{ing}</li>)}
          </ul>
        </div>
        <div className="mb-4">
          <span className="font-semibold">Instructions:</span>
          <ol className="list-decimal list-inside ml-4">
            {recipe.instructions &&
              recipe.instructions.map((step, idx) => <li key={idx}>{step}</li>)}
          </ol>
        </div>
      </div>
    </div>
  );
}
