"use client";
import { useState } from "react";
import axios from "axios";

interface WeatherData {
  address: string;
  resolvedAddress: string;
  currentConditions: {
    temp: number;
    conditions: string;
    humidity: number;
    windspeed: number;
    pressure: number;
    visibility: number;
  };
  description: string;
}

export default function Home() {
  const [city, setCity] = useState<string>("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const getWeather = async () => {
    if (!city.trim()) {
      setError("Please enter a city name");
      return;
    }

    setLoading(true);
    setError("");
    
    try {
      // Try the original city name first
      let res = await axios.get<WeatherData>(
        `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(city)}?unitGroup=metric&key=CE3YKGS3VL7WE93CFQ4B5FJA6&contentType=json`
      );
      
      console.log('API Response:', res.data); // Debug log
      
      // Check if the response has the expected structure
      if (res.data && res.data.currentConditions) {
        setWeather(res.data);
      } else {
        throw new Error('Invalid API response structure');
      }
    } catch (err: any) {
      console.error('Error fetching weather:', err);
      
      // If the error is about address being too short, try with common suffixes
      if (err.response?.data?.includes('Address is too short to be uniquely identified')) {
        try {
          const suggestions = [
            `${city}, Philippines`,
            `${city} City`,
            `${city}, USA`,
            `${city}, Canada`,
            `${city}, UK`,
            `${city}, Australia`
          ];
          
          // Try each suggestion until one works
          for (const suggestion of suggestions) {
            try {
              const res = await axios.get<WeatherData>(
                `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(suggestion)}?unitGroup=metric&key=CE3YKGS3VL7WE93CFQ4B5FJA6&contentType=json`
              );
              
              if (res.data && res.data.currentConditions) {
                setWeather(res.data);
                setError(""); // Clear any previous error
                return; // Success, exit the function
              }
            } catch (suggestionErr) {
              // Continue to next suggestion
              continue;
            }
          }
          
          // If none of the suggestions worked
          setError(`"${city}" is too ambiguous. Please try: "${city}, Philippines" or "${city} City" or be more specific with the location.`);
        } catch (retryErr) {
          setError(`"${city}" is too ambiguous. Please try: "${city}, Philippines" or "${city} City" or be more specific with the location.`);
        }
      } else if (err.response?.status === 400) {
        setError("Invalid city name. Please check the spelling and try again.");
      } else if (err.response?.status === 401) {
        setError("API key error. Please check your API configuration.");
      } else if (err.response?.status === 429) {
        setError("Too many requests. Please wait a moment and try again.");
      } else {
        setError(`Failed to fetch weather data: ${err.message}`);
      }
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-6">
      <h1 className="text-3xl font-bold mb-4">Weather App</h1>
      <input
        type="text"
        placeholder="Enter city (e.g., Cebu City, Philippines or London, UK)"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        className="border p-2 rounded mb-2 w-80 text-center"
      />
      <button
        onClick={getWeather}
        disabled={loading}
        className="bg-blue-500 text-white px-4 py-2 rounded disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {loading ? "Loading..." : "Get Weather"}
      </button>

      {error && (
        <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {weather && weather.currentConditions && (
        <div className="mt-4 text-center p-6 bg-blue-50 rounded-lg shadow-lg max-w-md">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{weather.resolvedAddress || weather.address}</h2>
          <p className="text-4xl font-bold text-blue-600 mb-2">🌡 {Math.round(weather.currentConditions.temp)} °C</p>
          <p className="text-xl text-gray-700 mb-3">☁ {weather.currentConditions.conditions}</p>
          <p className="text-sm text-gray-600 mb-2">{weather.description}</p>
          <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
            <div className="bg-white p-2 rounded">
              <p className="text-gray-600">💧 Humidity</p>
              <p className="font-semibold">{Math.round(weather.currentConditions.humidity)}%</p>
            </div>
            <div className="bg-white p-2 rounded">
              <p className="text-gray-600">💨 Wind</p>
              <p className="font-semibold">{Math.round(weather.currentConditions.windspeed)} km/h</p>
            </div>
            <div className="bg-white p-2 rounded">
              <p className="text-gray-600">📊 Pressure</p>
              <p className="font-semibold">{Math.round(weather.currentConditions.pressure)} hPa</p>
            </div>
            <div className="bg-white p-2 rounded">
              <p className="text-gray-600">👁 Visibility</p>
              <p className="font-semibold">{Math.round(weather.currentConditions.visibility)} km</p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
