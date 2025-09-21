import IndexCardsGrid from "../../components/market/IndexCardsGrid";

const TopIndices = () => {
	return (
		<section className="py-12 bg-gray-50 dark:bg-gray-900">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="text-center mb-12">
					<h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">
						📊 Live Market Indices
					</h2>
					<p className="mt-4 text-xl text-gray-600 dark:text-gray-300">
						Real-time data updates every 30 seconds
					</p>
				</div>
				<IndexCardsGrid />
			</div>
		</section>
	);
};

export default TopIndices;
