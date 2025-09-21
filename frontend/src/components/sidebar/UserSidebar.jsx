import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { STOCK_RESEARCH, USER_DASHBOARD } from "../../routes/urls";
import {
	BarChart3Icon,
	SearchIcon,
	TrendingUpIcon,
	LineChartIcon,
	BookOpenIcon,
	BellIcon,
	SettingsIcon,
	UserIcon,
	LogOutIcon,
	PieChartIcon,
	TargetIcon
} from "lucide-react";

const links = [
	{ name: "Dashboard", path: USER_DASHBOARD, icon: BarChart3Icon, color: "from-blue-500 to-cyan-500" },
	{ name: "Stock Research", path: STOCK_RESEARCH, icon: SearchIcon, color: "from-emerald-500 to-teal-500" },
	// { name: "Technical Analysis", path: "", icon: LineChartIcon, color: "from-purple-500 to-indigo-500" },
	// { name: "Market Scanner", path: "", icon: TargetIcon, color: "from-orange-500 to-amber-500" },
	// { name: "Portfolio", path: "", icon: PieChartIcon, color: "from-green-500 to-emerald-500" },
	// { name: "Watchlist", path: "", icon: BookOpenIcon, color: "from-pink-500 to-rose-500" },
	// { name: "Alerts", path: "", icon: BellIcon, color: "from-red-500 to-pink-500" },
	// { name: "Settings", path: "", icon: SettingsIcon, color: "from-slate-500 to-gray-500" },
];

const UserSidebar = () => {
	const location = useLocation();
	const [activeLink, setActiveLink] = useState(location.pathname);
	const [hoveredLink, setHoveredLink] = useState(null);

	return (
		<aside className="w-64 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 shadow-2xl min-h-screen p-4 flex flex-col justify-between transition-all duration-500 border-r border-purple-500/20">
			<div className="flex flex-col h-full">
				{/* Logo Section */}
				<div className="mb-6">
					<div className="flex items-center gap-3 mb-2">
						<div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-blue-600 rounded-lg flex items-center justify-center">
							<TrendingUpIcon className="h-4 w-4 text-white" />
						</div>
						<h2 className="text-lg font-bold bg-gradient-to-r from-emerald-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
							TradeAnalyzer
						</h2>
					</div>
					<p className="text-gray-400 text-xs ml-11">Research & Analysis Platform</p>
				</div>

				{/* Navigation Links - Scrollable */}
				<nav className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-500/20 scrollbar-track-transparent">
					<ul className="flex flex-col gap-2 pr-2">
						{links.map((link, index) => {
							const Icon = link.icon;
							const isActive = activeLink === link.path;
							const isHovered = hoveredLink === link.name;

							return (
								<li key={link.name} className="relative group">
									<Link
										to={link.path}
										onClick={() => setActiveLink(link.path)}
										onMouseEnter={() => setHoveredLink(link.name)}
										onMouseLeave={() => setHoveredLink(null)}
										className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-300 transform hover:scale-[1.02] overflow-hidden
											${isActive ? `bg-gradient-to-r ${link.color} text-white shadow-lg shadow-purple-500/25`
												: "text-gray-300 hover:text-white hover:bg-white/10 backdrop-blur-sm"
											}`}
									>
										{/* Animated background */}
										<div className={`absolute inset-0 bg-gradient-to-r ${link.color} opacity-0 transition-opacity duration-300 ${isHovered && !isActive ? 'opacity-20' : ''}`} />

										{/* Glowing effect for active item */}
										{isActive && (
											<div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent animate-pulse" />
										)}

										{/* Icon */}
										<div className={`relative z-10 transition-all duration-300 ${isActive
											? "text-white"
											: isHovered
												? "text-white"
												: "text-gray-400"
											}`}>
											<Icon className="h-4 w-4" />
										</div>

										<span className={`relative z-10 font-medium text-sm transition-all duration-300 ${isActive ? "text-white" : "text-gray-300 group-hover:text-white"
											}`}>
											{link.name}
										</span>

										{/* Active indicator */}
										{isActive && (
											<div className="absolute right-2 w-1.5 h-1.5 bg-white rounded-full animate-ping" />
										)}
									</Link>

									{/* Hover glow effect */}
									{isHovered && !isActive && (
										<div className={`absolute inset-0 bg-gradient-to-r ${link.color} opacity-10 rounded-lg blur-xl`} />
									)}
								</li>
							);
						})}
					</ul>
				</nav>

				{/* Market Performance Card */}
				<div className="mt-4 p-3 bg-gradient-to-r from-emerald-500/10 to-blue-500/10 rounded-xl border border-emerald-500/20 backdrop-blur-sm">
					<div className="flex items-center gap-2 mb-2">
						<div className="w-6 h-6 bg-gradient-to-r from-emerald-400 to-blue-500 rounded-lg flex items-center justify-center">
							<TrendingUpIcon className="h-3 w-3 text-white" />
						</div>
						<span className="text-white font-medium text-sm">Market Overview</span>
					</div>
					<div className="space-y-1.5">
						<div className="flex justify-between items-center">
							<span className="text-xs text-gray-400">S&P 500</span>
							<span className="text-emerald-400 font-semibold text-xs">+0.85%</span>
						</div>
						<div className="flex justify-between items-center">
							<span className="text-xs text-gray-400">NASDAQ</span>
							<span className="text-emerald-400 font-semibold text-xs">+1.23%</span>
						</div>
						<div className="flex justify-between items-center">
							<span className="text-xs text-gray-400">Active Alerts</span>
							<span className="text-amber-400 font-semibold text-xs">3</span>
						</div>
					</div>
				</div>
			</div>

			{/* Bottom Section */}
			<div className="space-y-3 mt-4">
				{/* User Profile */}
				<div className="p-3 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-xl border border-blue-500/20 backdrop-blur-sm">
					<div className="flex items-center gap-3">
						<div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
							<UserIcon className="h-5 w-5 text-white" />
						</div>
						<div>
							<p className="text-white font-semibold text-sm">Research Analyst</p>
							<p className="text-xs text-blue-300">Pro Subscriber</p>
						</div>
					</div>
				</div>

				{/* Logout Button */}
				<button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-300 group">
					<LogOutIcon className="h-4 w-4" />
					<span className="font-medium text-sm">Logout</span>
				</button>
			</div>
		</aside>
	);
};

export default UserSidebar;
