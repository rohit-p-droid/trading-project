import { useGetTopIndices } from "../../hooks/stock.hook";
import { SectionError, SectionLoader } from "../../components";

const TopIndices = () => {
	const { data: indices = [], isLoading, error } = useGetTopIndices();

	return (
		<section className="py-12 bg-gray-50 dark:bg-gray-900">
			<div className="max-w-6xl mx-auto px-4">
				<h2 className="text-2xl font-bold mb-8 text-gray-800 dark:text-white text-center">
					📊 Top Market Indices
				</h2>
				
				{isLoading ? (
					<SectionLoader />
				) : error ? (
					<SectionError />
				) : (
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
						{indices.map((index, i) => (
							<div
								key={i}
								className="bg-white dark:bg-gray-800 shadow-md rounded-xl p-6 text-center hover:scale-105 transform transition duration-300 ease-in-out"
							>
								<h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">
									{index.name}
								</h3>
								<p className="text-2xl font-bold text-gray-900 dark:text-white">
									{index.value}
								</p>
								<p
									className={`mt-2 text-sm font-medium ${index.change.startsWith("+") ? "text-green-600" : "text-red-600"
										}`}
								>
									{index.change} ({index.changePercent})
								</p>
							</div>
						))}
					</div>
				)}
			</div>
		</section>
	);
};

export default TopIndices;
