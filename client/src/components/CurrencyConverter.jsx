import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Helper component for loading/error states
const ModuleState = ({ message, type = 'loading' }) => {
  const classes = type === 'error' ? 'text-red-400' : 'text-gray-400 italic';
  return <p className={classes}>{message}</p>;
};

function CurrencyConverter() {
  const [amount, setAmount] = useState(100);
  const [conversion, setConversion] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleConvert = async (e) => {
    if (e) e.preventDefault(); 
    
    if (amount <= 0) {
      setError('Please enter a positive amount.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      // Passes the amount to the backend API via query parameter
      const response = await axios.get(`https://infohub-backend-zhsw.onrender.com/api/currency?amount=${amount}`);
      setConversion(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch conversion');
      setConversion(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Run once on mount to get initial data
  useEffect(() => {
    handleConvert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="w-full text-center">
      <h2 className="text-2xl font-semibold text-indigo-400 mb-6">
        Currency Converter
      </h2>
      <form onSubmit={handleConvert} className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="1"
            className="w-32 p-2 rounded-md bg-gray-100 text-gray-900 font-bold text-lg text-right focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
          <label className="text-lg font-medium text-gray-300">INR</label>
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="w-full max-w-xs px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition duration-200 disabled:bg-gray-500 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Converting...' : 'Convert'}
        </button>
      </form>

      {/* Render Results or Error */}
      <div className="mt-6 min-h-[60px]">
        {error && <ModuleState message={error} type="error" />}

        {!isLoading && !error && conversion && (
          <div className="text-xl space-y-2">
            <p>
              <strong className="text-gray-300">USD: </strong>
              <span className="text-green-400 font-bold">${conversion.usd}</span>
            </p>
            <p>
              <strong className="text-gray-300">EUR: </strong>
              <span className="text-blue-400 font-bold">€{conversion.eur}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default CurrencyConverter;