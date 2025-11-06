import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Helper component for loading/error states
const ModuleState = ({ message, type = 'loading' }) => {
  const classes = type === 'error' ? 'text-red-400' : 'text-gray-400 italic';
  return <p className={classes}>{message}</p>;
};

// List of major cities/countries for the select dropdown
const LOCATIONS = [
  { value: 'London,GB', label: 'United Kingdom (London)' },
  { value: 'New Delhi,IN', label: 'India (New Delhi)' },
  { value: 'New York,US', label: 'USA (New York)' },
  { value: 'Tokyo,JP', label: 'Japan (Tokyo)' },
  { value: 'Paris,FR', label: 'France (Paris)' },
  { value: 'Sydney,AU', label: 'Australia (Sydney)' },
];

function WeatherModule() {
  const [weather, setWeather] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(LOCATIONS[0].value); // Default location: London,GB
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Function to handle location change from the select dropdown
  const handleLocationChange = (event) => {
    setSelectedLocation(event.target.value);
  };

  useEffect(() => {
    const fetchWeather = async () => {
      // Find the display name for the loading message
      const locationLabel = LOCATIONS.find(loc => loc.value === selectedLocation)?.label || selectedLocation;
      
      setIsLoading(true);
      setError(null); // Clear previous error

      try {
        // NOTE: Changed to the /api/weather-summary endpoint to include the Gemini summary
        const response = await axios.get(`https://infohub-backend-zhsw.onrender.com/api/weather-summary?city=${selectedLocation}`);
        setWeather(response.data);
      } catch (err) {
        // Handle both network errors and server-side custom error messages
        const errorMessage = err.response?.data?.error || `Failed to fetch weather. Check console for details.`;
        setError(errorMessage);
        setWeather(null);
      } finally {
        setIsLoading(false);
      }
    };
    
    if (selectedLocation) {
      fetchWeather();
    }
  }, [selectedLocation]); // Effect runs whenever a new location is selected

  if (isLoading) {
    const loadingCity = LOCATIONS.find(loc => loc.value === selectedLocation)?.label || selectedLocation;
    return <ModuleState message={`Loading weather for ${loadingCity}...`} />;
  }

  if (error) {
    return <ModuleState message={error} type="error" />;
  }

  // Ensure weather object and necessary fields exist before rendering
  if (!weather || !weather.temperature || !weather.condition) {
      return <ModuleState message="Weather data structure invalid." type="error" />;
  }

  return (
    <div className="flex flex-col items-center text-center p-6 bg-slate-800 rounded-xl shadow-2xl">
      <h2 className="text-2xl font-semibold text-indigo-400 mb-4">
        Current Weather in {weather.city}
      </h2> 
      
      {/* Location Select Container */}
      <select 
        className='p-2 rounded-lg bg-slate-700 text-white mb-6 border border-indigo-500 cursor-pointer focus:ring-2 focus:ring-indigo-300' 
        value={selectedLocation} 
        onChange={handleLocationChange}
      >
        <option disabled value="">Select your location</option>
        {LOCATIONS.map((loc) => (
          <option key={loc.value} value={loc.value}>
            {loc.label}
          </option>
        ))}
      </select>
      
      {/* Weather Details */}
      {weather.icon && (
        <img
          src={`http://openweathermap.org/img/wn/${weather.icon}@2x.png`}
          alt={weather.condition}
          className="w-24 h-24 -my-4"
        />
      )}
      <div className="text-7xl font-extrabold text-white">
        {weather.temperature.toFixed(1)}°C
      </div>
      <div className="text-xl text-gray-300 capitalize mb-6">
        {weather.condition}
      </div>
      
      {/* AI Summary Section */}
      {weather.summary && (
          <div className='mt-4 p-4 bg-slate-700 rounded-lg max-w-sm text-sm text-indigo-200 border-l-4 border-indigo-400'>
              <p className='font-medium text-indigo-300 mb-1'>🤖 Gemini Assistant says:</p>
              <p>{weather.summary}</p>
          </div>
      )}
    </div>
  );
}

export default WeatherModule;