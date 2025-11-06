const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY; 
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.use(cors());
app.use(express.json());

 
async function fetchWithRetry(url, options, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            const response = await fetch(url, options);
            if (!response.ok) {
                if (response.status >= 400 && response.status < 500) {
                    const errorBody = await response.json();
                    throw new Error(`Gemini API client error: ${response.status} - ${errorBody.error.message}`);
                }
                throw new Error(`Gemini API server error: ${response.status} - ${response.statusText}`);
            }
            return response;
        } catch (error) {
            if (i === maxRetries - 1) {
                console.error("Fetch failed after all retries:", error);
                throw error;
            }
        
            const delay = Math.pow(2, i) * 1000;
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
}

async function generateGeminiSummary(weatherData) {
    const userPrompt = `Current weather in ${weatherData.city}: ${weatherData.temperature}°C, ${weatherData.condition}.`;
    
    const systemPrompt = "You are a friendly, witty, and slightly philosophical AI weather assistant. Provide a concise, maximum two-sentence summary and a single piece of life advice based on the current weather conditions. Do not repeat the city name or the exact temperature in your output.";
    
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${GEMINI_API_KEY}`;

    const payload = {
        contents: [{ parts: [{ text: userPrompt }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
    };

    try {
        const response = await fetchWithRetry(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        const result = await response.json();
        const generatedText = result.candidates?.[0]?.content?.parts?.[0]?.text;

        if (generatedText) {
            return generatedText;
        } else {
            console.error('Gemini API returned no text:', JSON.stringify(result, null, 2));
            return "Failed to generate AI summary.";
        }
    } catch (error) {
        console.error('Error during Gemini API call:', error.message);
        throw new Error('AI assistant is currently unavailable.');
    }
}

const mockQuotes = [
  { text: "The best way to predict the future is to invent it.", author: "Alan Kay" },
  { text: "Life is 10% what happens to us and 90% how we react to it.", author: "Charles R. Swindoll" },
  { text: "Your time is limited, don't waste it living someone else's life.", author: "Steve Jobs" },
  { text: "Innovation distinguishes between a leader and a follower.", author: "Steve Jobs" },
];

 
const mockRates = {
  USD: 0.012, // 1 INR is about 0.012 USD
  EUR: 0.011, // 1 INR is about 0.011 EUR
};

// --- API Endpoints ---
app.get('/api/quote', async (req, res) => {
  await new Promise(resolve => setTimeout(resolve, 500)); 
  const quote = mockQuotes[Math.floor(Math.random() * mockQuotes.length)];
  res.json(quote);
});

app.get('/api/weather', async (req, res) => {
  await new Promise(resolve => setTimeout(resolve, 300));

  const city = req.query.city || 'London'; // Default to London if no city is provided
  
  if (!OPENWEATHER_API_KEY) {
    return res.status(500).json({ 
      error: 'OpenWeather API key not configured. Check your .env file.' 
    });
  }

  // The actual OpenWeatherMap current weather API endpoint
  const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${OPENWEATHER_API_KEY}`;

  try {
    const response = await axios.get(weatherUrl);
    const data = response.data;
    
    // Transform OpenWeatherMap response to the format expected by the frontend
    const weatherData = {
      city: data.name,
      temperature: data.main.temp,
      condition: data.weather[0].description,
      icon: data.weather[0].icon,
    };

    res.json(weatherData);

  } catch (error) {
    console.error(`Error fetching weather for ${city}:`, error.message);
    
    const status = error.response?.status === 404 ? 404 : 500;
    res.status(status).json({ 
        error: `Could not fetch weather for ${city}. Please check the city name. (Status: ${status})` 
    });
  }
});

app.get('/api/weather-summary', async (req, res) => {
    await new Promise(resolve => setTimeout(resolve, 300));

    const city = req.query.city || 'London';
    const weatherBaseUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${OPENWEATHER_API_KEY}`;

    if (!OPENWEATHER_API_KEY) {
        return res.status(500).json({ error: 'OpenWeather API key not configured.' });
    }
    if (!GEMINI_API_KEY) {
        console.warn('Gemini API key not configured. Providing only weather data.');
    }

    let weatherData = null;

    // --- Step 1: Fetch Weather Data ---
    try {
        const weatherResponse = await axios.get(weatherBaseUrl);
        const data = weatherResponse.data;
        weatherData = {
            city: data.name,
            temperature: data.main.temp,
            condition: data.weather[0].description,
            icon: data.weather[0].icon,
        };
    } catch (error) {
        const status = error.response?.status === 404 ? 404 : 500;
        return res.status(status).json({ 
            error: `Could not fetch core weather data for ${city}. (Status: ${status})` 
        });
    }


    let summary = 'AI summary unavailable.';
    if (GEMINI_API_KEY) {
        try {
            summary = await generateGeminiSummary(weatherData);
        } catch (error) {
            console.error('Gemini summary generation failed:', error.message);
            summary = 'AI assistant experienced an error.'; // Provide a fallback message
        }
    }
    res.json({
        ...weatherData,
        summary: summary.trim(),
    });
});

app.get('/api/currency', async (req, res) => {
  await new Promise(resolve => setTimeout(resolve, 500)); 

  const { amount = 100 } = req.query; 
  
  try {
    const inrAmount = parseFloat(amount);
    
    if (isNaN(inrAmount) || inrAmount < 0) {
        return res.status(400).json({ error: 'Invalid amount provided.' });
    }

    const usd = inrAmount * mockRates.USD;
    const eur = inrAmount * mockRates.EUR;

    res.json({
      baseAmount: inrAmount,
      usd: usd.toFixed(2),
      eur: eur.toFixed(2),
    });
  } catch (error) {
    console.error('Error processing currency:', error.message);
    res.status(500).json({ error: 'Could not perform currency conversion.' });
  }
});


app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}. Weather is now LIVE.`);
});