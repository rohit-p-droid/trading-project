const Hero = () => {
	return (
		<section className="flex flex-col md:flex-row items-center justify-between px-8 md:px-16 py-20">
			<div className="max-w-lg">
				<h1 className="text-4xl md:text-5xl font-bold leading-tight">
					Smarter Trading Decisions{" "}
					<span className="text-blue-600">Powered by AI</span>
				</h1>
				<p className="mt-4 text-lg text-gray-600">
					Real-time stock analysis, top gainers & losers, AI-driven insights,
					and personalized alerts to help you trade with confidence.
				</p>
				<div className="mt-6 flex space-x-4">
					<a
						href="#"
						className="bg-blue-600 text-white px-6 py-3 rounded-lg shadow hover:bg-blue-700"
					>
						Start Free Trial
					</a>
					<a
						href="#"
						className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-100"
					>
						Learn More
					</a>
				</div>
			</div>
			<div className="mt-10 md:mt-0 md:ml-10">
				<img
					src="public/banner1.jpg"
					alt="Trading Dashboard"
					className="rounded-xl shadow-lg"
				/>
			</div>
		</section>
	);
};

export default Hero;
