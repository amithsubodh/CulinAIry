const axios = require('axios');

// Search recipes from Spoonacular
const searchRecipes = async (req, res) => {
    try {
        const { query, number = 10 } = req.query;
        
        if (!query) {
            return res.status(400).json({ message: 'Search query is required' });
        }

        const response = await axios.get('https://api.spoonacular.com/recipes/complexSearch', {
            params: {
                apiKey: process.env.SPOONACULAR_API_KEY,
                query,
                number,
                addRecipeInformation: true,
                fillIngredients: true
            }
        });

        res.json(response.data);
    } catch (error) {
        console.error('Spoonacular API Error:', error.message);
        res.status(500).json({ 
            message: 'Error fetching recipes from Spoonacular',
            error: error.message 
        });
    }
};

// Get recipe details by ID
const getRecipeById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const response = await axios.get(`https://api.spoonacular.com/recipes/${id}/information`, {
            params: {
                apiKey: process.env.SPOONACULAR_API_KEY
            }
        });

        res.json(response.data);
    } catch (error) {
        console.error('Spoonacular API Error:', error.message);
        res.status(500).json({ 
            message: 'Error fetching recipe details from Spoonacular',
            error: error.message 
        });
    }
};

module.exports = {
    searchRecipes,
    getRecipeById
}; 