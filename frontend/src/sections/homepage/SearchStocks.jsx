import { useState, useEffect } from "react";
import { formmatDateTime } from "../../utils/datetime.util";
import { useSearchStock, useGetStock } from "../../hooks/stock.hook";

const SearchStocks = () => {
	const [query, setQuery] = useState("");
	const [debouncedQuery, setDebouncedQuery] = useState("");
	const [selectedSymbol, setSelectedSymbol] = useState("");
	const [selectedExchange, setSelectedExchange] = useState("");
	const [showSuggestions, setShowSuggestions] = useState(true);

	useEffect(() => {
		const delayDebounce = setTimeout(() => {
			setDebouncedQuery(query);
			if (query.trim().length >= 2) {
				setShowSuggestions(true); // Show suggestions when user is typing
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
	const { data: selectedStock, isLoading: loadingDetails, error: stockError } = useGetStock(selectedSymbol, selectedExchange);

	useEffect(() => {
		if (error) {
			console.log("Search error:", error);
		}
	}, [suggestions, isLoading, error, debouncedQuery]);

	useEffect(() => {
		if (stockError) {
			console.log("Stock details error:", stockError);
		}
	}, [stockError]);

	const handleStockSelect = (symbol, exchange) => {
		setSelectedSymbol(symbol);
		setSelectedExchange(exchange);
		setQuery(symbol);
		// Immediately clear both to hide suggestions
		setDebouncedQuery("");
		setShowSuggestions(false);
	};

	const highlightMatch = (text) => {
		const regex = new RegExp(`(${query})`, "gi");
		return text.replace(regex, `<mark class="bg-yellow-200 dark:bg-yellow-600 text-black dark:text-white">$1</mark>`);
	};

	return (
		<section className="py-12 bg-white dark:bg-gray-900">
			<div className="max-w-4xl mx-auto px-4 relative">
				<h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white text-center">
					🔍 Search Stocks
				</h2>

				{/* Search Bar */}
				<div className="flex items-center gap-2 relative">
					<input
						type="text"
						placeholder="Enter stock symbol or company name..."
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						className="flex-1 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
					/>
				</div>

				{/* Suggestions Dropdown */}
				{suggestions.length > 0 && debouncedQuery.trim().length >= 2 && showSuggestions && !selectedStock && (
					<ul className="absolute bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg mt-1 w-full z-20 max-h-80 overflow-y-auto shadow-lg animate-fadeIn">
						{suggestions.map((s, idx) => (
							<li
								key={`${s.symbol}-${s.exchange}-${idx}`}
								onClick={() => handleStockSelect(s.symbol, s.exchange)}
								className="px-4 py-3 cursor-pointer hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors duration-200 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
							>
								<div className="flex items-center justify-between">
									<div className="flex-1">
										<div className="flex items-center gap-2">
											<span
												className="font-semibold text-gray-900 dark:text-white"
												dangerouslySetInnerHTML={{
													__html: highlightMatch(s.symbol),
												}}
											/>
											<span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
												{s.exchange}
											</span>
											<span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded">
												{s.currency}
											</span>
										</div>
										<div
											className="text-gray-600 dark:text-gray-400 text-sm mt-1"
											dangerouslySetInnerHTML={{
												__html: highlightMatch(s.instrument_name),
											}}
										/>
										<div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
											{s.country} • {s.instrument_type}
										</div>
									</div>
									<svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
									</svg>
								</div>
							</li>
						))}
					</ul>
				)}

				{/* Loading for search suggestions */}
				{isLoading && debouncedQuery.trim().length >= 2 && showSuggestions && !selectedStock && (
					<div className="absolute bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg mt-1 w-full z-20 p-4 shadow-lg">
						<div className="flex items-center justify-center">
							<div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent mr-2"></div>
							<span className="text-gray-600 dark:text-gray-400">Searching...</span>
						</div>
					</div>
				)}

				{/* Loader for stock details */}
				{loadingDetails && (
					<div className="mt-6 text-center">
						<div className="animate-spin rounded-full h-10 w-10 border-t-2 border-blue-600 mx-auto"></div>
						<p className="text-gray-600 dark:text-gray-400 mt-2">Fetching details...</p>
					</div>
				)}

				{/* Stock Details */}
				{selectedStock && !loadingDetails && (
					<div className="mt-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
						{/* Header */}
						<div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
							<div className="flex items-center justify-between">
								<div>
									<h3 className="text-xl font-bold text-white">
										{selectedStock.name}
									</h3>
									<p className="text-blue-100 text-sm">{selectedStock.symbol}</p>
								</div>
								<div className="text-right">
									<p className="text-2xl font-bold text-white">
										{selectedStock.currency === "INR" ? "₹" : "$"}
										{selectedStock.regularMarketPrice?.toFixed(2) || "N/A"}
									</p>
									<p className={`text-sm font-semibold ${(selectedStock.regularMarketChange || 0) >= 0 ? "text-green-300" : "text-red-300"
										}`}>
										{(selectedStock.regularMarketChange >= 0 ? "+" : "")}
										{selectedStock.regularMarketChange?.toFixed(2) || "0.00"}
										({(selectedStock.regularMarketChangePercent >= 0 ? "+" : "")}
										{selectedStock.regularMarketChangePercent?.toFixed(2) || "0.00"}%)
									</p>
								</div>
							</div>
						</div>

						{/* Details Grid */}
						<div className="p-6">
							<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
								<div className="text-center">
									<p className="text-gray-500 dark:text-gray-400 text-xs font-medium uppercase tracking-wide">Market Cap</p>
									<p className="text-lg font-bold text-gray-900 dark:text-white">
										{selectedStock.marketCap ? `${selectedStock.currency === "INR" ? "₹" : "$"}${(selectedStock.marketCap / 1e9).toFixed(1)}B` : "N/A"}
									</p>
								</div>
								<div className="text-center">
									<p className="text-gray-500 dark:text-gray-400 text-xs font-medium uppercase tracking-wide">Volume</p>
									<p className="text-lg font-bold text-gray-900 dark:text-white">
										{selectedStock.regularMarketVolume ? `${(selectedStock.regularMarketVolume / 1e6).toFixed(1)}M` : "N/A"}
									</p>
								</div>
								<div className="text-center">
									<p className="text-gray-500 dark:text-gray-400 text-xs font-medium uppercase tracking-wide">High</p>
									<p className="text-lg font-bold text-green-600 dark:text-green-400">
										{selectedStock.regularMarketDayHigh?.toFixed(2) || "N/A"}
									</p>
								</div>
								<div className="text-center">
									<p className="text-gray-500 dark:text-gray-400 text-xs font-medium uppercase tracking-wide">Low</p>
									<p className="text-lg font-bold text-red-600 dark:text-red-400">
										{selectedStock.regularMarketDayLow?.toFixed(2) || "N/A"}
									</p>
								</div>
							</div>

							{/* Additional Info */}
							<div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600 flex justify-between items-center">
								<div className="text-center">
									<p className="text-gray-500 dark:text-gray-400 text-xs">Open</p>
									<p className="text-lg font-semibold text-gray-900 dark:text-white">
										{selectedStock.regularMarketOpen?.toFixed(2) || "N/A"}
									</p>
								</div>
								<div className="text-center">
									<p className="text-gray-500 dark:text-gray-400 text-xs">Updated</p>
									<p className="text-sm text-gray-700 dark:text-gray-300">
										{formmatDateTime(selectedStock.regularMarketTime)}
									</p>
								</div>
							</div>
						</div>
					</div>
				)}
			</div>
		</section>
	);
};

export default SearchStocks;
