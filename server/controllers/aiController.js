const axios = require("axios");

// console.log('COHERE_API_KEY:', process.env.COHERE_API_KEY);

exports.generateRecipe = async (req, res) => {
  const { ingredients } = req.body;
  console.log("AI generate endpoint hit. Ingredients:", ingredients);
  if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
    return res.status(400).json({ message: 'Ingredients are required.' });
  }

  try {
    const prompt = `Create a detailed recipe using only these ingredients: ${ingredients.join(", ")}. Return the result as a JSON object with fields: title, ingredients (array), instructions (array of steps).`;

    // Nebius AI (YandexGPT) API call
    const response = await axios.post(
      "https://llm.api.cloud.yandex.net/foundationModels/v1/completion",
      {
        modelUri: "gpt://b1gvmob95yysaplct532/yandexgpt/latest", // Use the correct model URI for your account
        completionOptions: {
          stream: false,
          temperature: 0.7,
          maxTokens: "600"
        },
        messages: [
          { role: "system", text: "You are a helpful chef assistant." },
          { role: "user", text: prompt }
        ]
      },
      {
        headers: {
          "Authorization": `Api-Key ${process.env.NEBIUS_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    // The Nebius API returns the result in response.data.result.alternatives[0].message.text
    const text = response.data.result.alternatives[0].message.text;
    let recipe;
    try {
      recipe = JSON.parse(text);
    } catch (err) {
      console.error('Failed to parse Nebius AI response:', text);
      return res.status(500).json({ message: 'Failed to parse Nebius AI response.', raw: text });
    }

    res.json({ recipe });
  } catch (error) {
    console.error("AI Recipe Generation Error:", error?.response?.data || error.message || error);
    res.status(500).json({ message: error.message || 'Failed to generate recipe.' });
  }
}; 