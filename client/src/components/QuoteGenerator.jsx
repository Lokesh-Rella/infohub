import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ModuleState = ({ message, type = 'loading' }) => {
  const classes = type === 'error' ? 'text-red-400' : 'text-gray-400 italic';
  return <p className={classes}>{message}</p>;
};

function QuoteGenerator() {
  const [quote, setQuote] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchQuote = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Calls the backend endpoint defined in server.js
      const response = await axios.get('https://infohub-backend-zhsw.onrender.com/api/quote');
      setQuote(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch quote');
      setQuote(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQuote();
  }, []);

  const renderContent = () => {
    if (isLoading && !quote) {
      return <ModuleState message="Loading quote..." />;
    }
    if (error) {
      return <ModuleState message={error} type="error" />;
    }
    if (quote) {
      return (
        <figure className='w-full'>
          <blockquote className="text-xl italic text-gray-100">
            "{quote.text}"
          </blockquote>
          <figcaption className="mt-4 text-right font-medium text-indigo-400">
            — {quote.author}
          </figcaption>
        </figure>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col justify-between w-full min-h-[200px]">
      <div className="flex-grow flex items-center justify-center">
        {renderContent()}
      </div>
      <button
        onClick={fetchQuote}
        disabled={isLoading}
        className="mt-6 w-full px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition duration-200 disabled:bg-gray-500 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Loading...' : 'Get New Quote'}
      </button>
    </div>
  );
}

export default QuoteGenerator;