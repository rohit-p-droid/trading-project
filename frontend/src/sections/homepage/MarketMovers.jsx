import { SectionError, SectionLoader } from "../../components";
import { useGetTopGainersLosers } from "../../hooks/stock.hook";

const MarketMovers = () => {
    const { data = {}, isLoading, error } = useGetTopGainersLosers();

    return (
        <section className="px-8 md:px-16 py-20 bg-white">
            <h2 className="text-3xl font-bold text-center">Market Movers</h2>
            <p className="text-center text-gray-600 mt-2">Top gainers and losers today</p>

            {isLoading ? (
                <SectionLoader />
            ) : error ? (
                <SectionError />
            ) : (
                <div className="mt-12 grid md:grid-cols-2 gap-8">
                    {/* Gainers */}
                    <div className="bg-gray-50 p-6 rounded-xl shadow">
                        <h3 className="text-xl font-semibold text-green-600 mb-4">📈 Top Gainers</h3>
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b text-gray-600">
                                    <th className="py-2">Symbol</th>
                                    <th className="py-2">Name</th>
                                    <th className="py-2">Price</th>
                                    <th className="py-2">Change</th>
                                    <th className="py-2">%</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data?.gainers?.map((stock, idx) => (
                                    <tr key={idx} className="border-b hover:bg-green-50">
                                        <td className="py-2 font-semibold">{stock.symbol}</td>
                                        <td className="py-2">{stock.name}</td>
                                        <td className="py-2">{stock.price}</td>
                                        <td className="py-2 text-green-600">{stock.change}</td>
                                        <td className="py-2 text-green-600">{stock.percent}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Losers */}
                    <div className="bg-gray-50 p-6 rounded-xl shadow">
                        <h3 className="text-xl font-semibold text-red-600 mb-4">📉 Top Losers</h3>
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b text-gray-600">
                                    <th className="py-2">Symbol</th>
                                    <th className="py-2">Name</th>
                                    <th className="py-2">Price</th>
                                    <th className="py-2">Change</th>
                                    <th className="py-2">%</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data?.losers?.map((stock, idx) => (
                                    <tr key={idx} className="border-b hover:bg-red-50">
                                        <td className="py-2 font-semibold">{stock.symbol}</td>
                                        <td className="py-2">{stock.name}</td>
                                        <td className="py-2">{stock.price}</td>
                                        <td className="py-2 text-red-600">{stock.change}</td>
                                        <td className="py-2 text-red-600">{stock.percent}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </section>
    );
};

export default MarketMovers;
