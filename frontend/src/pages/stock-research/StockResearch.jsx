import React, { useState, useEffect } from "react";
import { useSearchStock, useGetStockDetails } from "../../hooks/stock.hook";
import StockDetails from "../../components/StockDetails";

const StockResearch = () => {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedSymbol, setSelectedSymbol] = useState("");
  const [selectedExchange, setSelectedExchange] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(true);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      setDebouncedQuery(query);
      if (query.trim().length >= 2) {
        setShowSuggestions(true);
        // Clear selected stock if user is searching for something different
        if (selectedSymbol && query !== selectedSymbol) {
          setSelectedSymbol("");
          setSelectedExchange("");
        }
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [query, selectedSymbol]);

  const { data: suggestions = [], isLoading, error } = useSearchStock(debouncedQuery);

  const handleStockSelect = (symbol, exchange) => {
    setSelectedSymbol(symbol);
    setSelectedExchange(exchange);
    setQuery(symbol);
    // Immediately clear both to hide suggestions
    setDebouncedQuery("");
    setShowSuggestions(false);
  };

  const highlightMatch = (text) => {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, "gi");
    return text.replace(regex, `<mark class="bg-yellow-200 dark:bg-yellow-600 text-black dark:text-white">$1</mark>`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6 text-gray-800 dark:text-white">
          Stock Research & Analysis
        </h1>

        {/* Search Box */}
        <div className="relative mb-8">
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search stocks by symbol or company name (e.g., TCS, INFY, RELIANCE, AAPL)"
              className="w-full px-6 py-4 text-lg rounded-2xl border border-gray-300 dark:border-gray-700 
              focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 focus:outline-none 
              dark:bg-gray-800 dark:text-white shadow-lg transition-all duration-300
              hover:shadow-xl"
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <svg className="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Suggestions Dropdown */}
          {suggestions.length > 0 && debouncedQuery.trim().length >= 2 && showSuggestions && !selectedSymbol && (
            <ul className="absolute w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl mt-2 z-20 max-h-80 overflow-y-auto shadow-2xl animate-fadeIn">
              {suggestions.map((s, idx) => (
                <li
                  key={`${s.symbol}-${s.exchange}-${idx}`}
                  onClick={() => handleStockSelect(s.symbol, s.exchange)}
                  className="px-6 py-4 cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors duration-200 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <span
                          className="font-semibold text-lg text-gray-900 dark:text-white"
                          dangerouslySetInnerHTML={{
                            __html: highlightMatch(s.symbol),
                          }}
                        />
                        <span className="text-xs bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 px-3 py-1 rounded-full font-medium">
                          {s.exchange}
                        </span>
                        <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-3 py-1 rounded-full">
                          {s.currency}
                        </span>
                      </div>
                      <div
                        className="text-gray-600 dark:text-gray-400 text-sm mt-2"
                        dangerouslySetInnerHTML={{
                          __html: highlightMatch(s.instrument_name),
                        }}
                      />
                      <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        {s.country} • {s.instrument_type}
                      </div>
                    </div>
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Loading for search suggestions */}
          {isLoading && debouncedQuery.trim().length >= 2 && showSuggestions && !selectedSymbol && (
            <div className="absolute w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl mt-2 z-20 p-6 shadow-2xl">
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-emerald-600 border-t-transparent mr-3"></div>
                <span className="text-gray-600 dark:text-gray-400">Searching stocks...</span>
              </div>
            </div>
          )}

          {/* Error state */}
          {error && debouncedQuery.trim().length >= 2 && (
            <div className="absolute w-full bg-white dark:bg-gray-800 border border-red-200 dark:border-red-700 rounded-xl mt-2 z-20 p-6 shadow-2xl">
              <div className="flex items-center justify-center text-red-600 dark:text-red-400">
                <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Error searching stocks. Please try again.</span>
              </div>
            </div>
          )}
        </div>

        {/* Stock Details Section */}
        {selectedSymbol && selectedExchange ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
            <StockDetails symbol={selectedSymbol} exchange={selectedExchange} />
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="mx-auto w-24 h-24 bg-gradient-to-r from-emerald-400 to-blue-500 rounded-full flex items-center justify-center mb-6">
              <svg className="h-12 w-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">
              Start Your Stock Research
            </h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
              Search for any stock symbol or company name to view comprehensive analysis including fundamentals, 
              technical indicators, latest news, and interactive charts.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
              <span className="px-4 py-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-full">
                Fundamentals
              </span>
              <span className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full">
                Technical Analysis
              </span>
              <span className="px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full">
                Latest News
              </span>
              <span className="px-4 py-2 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full">
                Charts & Indicators
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockResearch;
