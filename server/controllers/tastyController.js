const axios = require('axios');

const RAPIDAPI_KEY = 'f7b772d424msh9d95e392d55650ap10b5a9jsnfc7b8ade35a3';
const RAPIDAPI_HOST = 'tasty.p.rapidapi.com';

// Search recipes from Tasty
const searchRecipes = async (req, res) => {
    try {
        const { query, from = 0, size = 10 } = req.query;
        if (!query) {
            return res.status(400).json({ message: 'Search query is required' });
        }
        const response = await axios.get('https://tasty.p.rapidapi.com/recipes/list', {
            params: {
                q: query,
                from,
                size
            },
            headers: {
                'X-RapidAPI-Key': RAPIDAPI_KEY,
                'X-RapidAPI-Host': RAPIDAPI_HOST
            }
        });
        res.json(response.data);
    } catch (error) {
        console.error('Tasty API Error:', error.message);
        res.status(500).json({
            message: 'Error fetching recipes from Tasty',
            error: error.message
        });
    }
};

// Get recipe details by ID
const getRecipeById = async (req, res) => {
    try {
        const { id } = req.params;
        const response = await axios.get('https://tasty.p.rapidapi.com/recipes/get-more-info', {
            params: { id },
            headers: {
                'X-RapidAPI-Key': RAPIDAPI_KEY,
                'X-RapidAPI-Host': RAPIDAPI_HOST
            }
        });
        res.json(response.data);
    } catch (error) {
        console.error('Tasty API Error:', error.message);
        res.status(500).json({
            message: 'Error fetching recipe details from Tasty',
            error: error.message
        });
    }
};

module.exports = {
    searchRecipes,
    getRecipeById
}; 