const OpenAI = require("openai");
const client = new OpenAI({
  baseURL: "https://api.studio.nebius.com/v1/",
  apiKey: process.env.NEBIUS_API_KEY,
});

client.chat.completions.create({
  "temperature": 0.6,
  "model": "meta-llama/Meta-Llama-3.1-70B-Instruct",
  "messages": [
    {
      "role": "user",
      "content": "Hello!"
    }
  ]
})
.then((completion) => console.log(completion));
