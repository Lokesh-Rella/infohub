import React, { useState } from 'react';
import WeatherModule from './components/WeatherModule';
import CurrencyConverter from './components/CurrencyConverter';
import QuoteGenerator from './components/QuoteGenerator';

function App() {
  const [activeTab, setActiveTab] = useState('Weather');

  const tabs = ['Weather', 'Currency', 'Quote'];

  const renderModule = () => {
    switch (activeTab) {
      case 'Weather':
        return <WeatherModule />;
      case 'Currency':
        return <CurrencyConverter />;
      case 'Quote':
        return <QuoteGenerator />;
      default:
        return <WeatherModule />;
    }
  };

  // Helper function for dynamic tab styling
  const getTabClasses = (tabName) => {
    const baseClasses = "py-2 px-4 rounded-md font-medium transition-all duration-200 ease-in-out";
    if (activeTab === tabName) {
      return `${baseClasses} bg-indigo-600 text-white shadow-md`;
    }
    return `${baseClasses} bg-gray-700 text-gray-300 hover:bg-gray-600`;
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4">
      <div className="max-w-md w-full mx-auto">
        <h1 className="text-4xl font-bold text-center text-white mb-8">
          InfoHub Dashboard
        </h1>

        {/* Tab Navigation */}
        <nav className="flex justify-center space-x-2 sm:space-x-4 mb-6 p-2 bg-gray-800 rounded-lg shadow-inner">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={getTabClasses(tab)}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>

        {/* Content Area */}
        <main className="bg-gray-800 rounded-xl shadow-2xl p-6 sm:p-8 min-h-[300px] flex items-center justify-center">
          {renderModule()}
        </main>
      </div>
    </div>
  );
}

export default App;