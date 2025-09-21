import React, { useState, useEffect } from "react";
import { 
	BellIcon, 
	MoonStarIcon, 
	SunriseIcon, 
	SearchIcon, 
	BarChart3Icon, 
	TrendingUpIcon,
	Activity,
	Target,
	MessageCircle
} from "lucide-react";

const UserHeader = () => {
	const [theme, setTheme] = useState(() => {
		// Initialize theme from localStorage or system preference
		const savedTheme = localStorage.getItem("theme");
		if (savedTheme) {
			return savedTheme;
		}
		// Check system preference
		if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
			return "dark";
		}
		return "light";
	});
	const [isSearchFocused, setIsSearchFocused] = useState(false);

	useEffect(() => {
		// Apply theme to document
		const root = document.documentElement;
		if (theme === "dark") {
			root.classList.add("dark");
			root.setAttribute("data-theme", "dark");
		} else {
			root.classList.remove("dark");
			root.setAttribute("data-theme", "light");
		}
		localStorage.setItem("theme", theme);
	}, [theme]);

	// Apply theme immediately on component mount
	useEffect(() => {
		const root = document.documentElement;
		if (theme === "dark") {
			root.classList.add("dark");
			root.setAttribute("data-theme", "dark");
		} else {
			root.classList.remove("dark");
			root.setAttribute("data-theme", "light");
		}
	}, []);

	const toggleTheme = () => {
		const newTheme = theme === "dark" ? "light" : "dark";
		setTheme(newTheme);
	};

	return (
		<header className="w-full bg-gradient-to-r from-slate-50 via-emerald-50 to-blue-50 dark:from-gray-900 dark:via-emerald-900 dark:to-slate-900 shadow-xl px-6 py-4 flex justify-between items-center transition-all duration-500 border-b border-emerald-200/50 dark:border-emerald-500/20 backdrop-blur-lg">
			<div className="flex items-center gap-6">
				<div>
					<h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
						Research Hub
					</h1>
					<p className="text-sm text-gray-500 dark:text-gray-400">Market Analysis & Trading Intelligence</p>
				</div>

				{/* Market Stats */}
				<div className="hidden md:flex items-center gap-4 ml-8">
					<div className="flex items-center gap-2 px-3 py-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl">
						<TrendingUpIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
						<span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">SPY +0.85%</span>
					</div>
					<div className="flex items-center gap-2 px-3 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
						<Activity className="h-4 w-4 text-blue-600 dark:text-blue-400" />
						<span className="text-sm font-semibold text-blue-700 dark:text-blue-300">Vol: High</span>
					</div>
					<div className="text-sm text-gray-600 dark:text-gray-400">
						Watchlist: <span className="font-semibold text-purple-600 dark:text-purple-400">12 stocks</span>
					</div>
				</div>
			</div>

			<div className="flex items-center gap-4">
				{/* Search Bar */}
				<div className="relative hidden lg:block">
					<div className={`flex items-center gap-2 px-4 py-2 bg-white/80 dark:bg-gray-800/80 rounded-2xl border transition-all duration-300 backdrop-blur-sm ${isSearchFocused
						? "border-blue-500 shadow-lg shadow-blue-500/25 ring-4 ring-blue-500/10"
						: "border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-purple-400"
						}`}>
						<SearchIcon className="h-4 w-4 text-gray-400" />
						<input
							type="text"
							placeholder="Search stocks, news..."
							onFocus={() => setIsSearchFocused(true)}
							onBlur={() => setIsSearchFocused(false)}
							className="bg-transparent text-sm text-gray-700 dark:text-gray-300 placeholder-gray-400 focus:outline-none w-48"
						/>
					</div>
				</div>

				{/* Action Buttons */}
				<div className="flex items-center gap-3">
					{/* Messages */}
					<button className="relative p-3 bg-gradient-to-r from-purple-500/10 to-pink-500/10 hover:from-purple-500/20 hover:to-pink-500/20 rounded-2xl transition-all duration-300 group border border-purple-200/50 dark:border-purple-500/20">
						<MessageCircle className="h-5 w-5 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform duration-300" />
						<span className="absolute -top-1 -right-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-xs text-white font-bold">3</span>
					</button>

					{/* Notifications */}
					<button className="relative p-3 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 hover:from-blue-500/20 hover:to-cyan-500/20 rounded-2xl transition-all duration-300 group border border-blue-200/50 dark:border-blue-500/20">
						<BellIcon className="h-5 w-5 text-blue-600 dark:text-blue-400 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
						<span className="absolute -top-1 -right-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-orange-500 text-xs text-white font-bold animate-pulse">5</span>
					</button>

					{/* Theme Toggle */}
					<button
						onClick={toggleTheme}
						className="relative p-3 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 hover:from-yellow-500/20 hover:to-orange-500/20 rounded-2xl transition-all duration-300 group border border-yellow-200/50 dark:border-orange-500/20 overflow-hidden"
						title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
					>
						<div className="relative z-10">
							{theme === "dark" ? (
								<SunriseIcon className="h-5 w-5 text-yellow-500 group-hover:scale-110 group-hover:rotate-180 transition-all duration-500" />
							) : (
								<MoonStarIcon className="h-5 w-5 text-gray-700 group-hover:text-purple-600 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
							)}
						</div>
						{/* Animated background */}
						<div className="absolute inset-0 bg-gradient-to-r from-yellow-400/20 to-orange-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
					</button>
				</div>

				{/* User Profile */}
				<div className="relative group">
					<div className="relative">
						<img
							src="https://i.pravatar.cc/40"
							alt="User Profile"
							className="h-11 w-11 rounded-2xl cursor-pointer transition-all duration-300 group-hover:scale-110 border-2 border-transparent group-hover:border-gradient-to-r group-hover:from-blue-500 group-hover:to-purple-500"
						/>
						<div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300" />

						{/* Online status */}
						<div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-2 border-white dark:border-gray-900 animate-pulse" />
					</div>

					{/* Hover dropdown indicator */}
					<div className="absolute top-full right-0 mt-2 w-3 h-3 bg-white dark:bg-gray-800 transform rotate-45 opacity-0 group-hover:opacity-100 transition-opacity duration-300 border border-gray-200 dark:border-gray-600" />
				</div>
			</div>
		</header>
	);
};

export default UserHeader;
