import { SectionError, SectionLoader } from "../../components";
import { useGetTopGainersLosers } from "../../hooks/stock.hook";

const MarketMovers = () => {
    const { data = {}, isLoading, error } = useGetTopGainersLosers();

    // Data validation badge component
    const ValidationBadge = ({ validated, validationScore, sourceList }) => {
        const scorePercentage = Math.round((validationScore || 0) * 100);
        const badgeColor = validated 
            ? scorePercentage >= 80 ? 'bg-green-100 text-green-800' 
                : scorePercentage >= 60 ? 'bg-yellow-100 text-yellow-800'
                : 'bg-orange-100 text-orange-800'
            : 'bg-red-100 text-red-800';
        
        const tooltip = `Validation Score: ${scorePercentage}%\nSources: ${sourceList?.join(', ') || 'Unknown'}`;

        return (
            <span 
                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badgeColor}`}
                title={tooltip}
            >
                {validated ? '✓' : '⚠'} {scorePercentage}%
            </span>
        );
    };

    // Consensus indicator for individual stocks
    const ConsensusIndicator = ({ consensus, sources }) => {
        if (!sources || sources.length <= 1) return null;
        
        const consensusPercentage = Math.round((consensus || 0) * 100);
        const color = consensusPercentage >= 80 ? 'text-green-600' : 
                      consensusPercentage >= 60 ? 'text-yellow-600' : 'text-orange-600';
        
        return (
            <span className={`text-xs ${color}`} title={`Consensus: ${consensusPercentage}%`}>
                ●
            </span>
        );
    };

    // Data source information component
    const DataSourceInfo = ({ sourceList, fetchedAt, validated, validationScore }) => {
        const lastUpdated = fetchedAt ? new Date(fetchedAt).toLocaleTimeString() : 'Unknown';
        
        return (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                        <span className="text-blue-700 font-medium">Data Quality:</span>
                        <ValidationBadge 
                            validated={validated} 
                            validationScore={validationScore} 
                            sourceList={sourceList} 
                        />
                    </div>
                    <div className="text-blue-600">
                        <span>Updated: {lastUpdated}</span>
                    </div>
                </div>
                <div className="mt-2 text-xs text-blue-600">
                    Sources: {sourceList?.join(' + ') || 'Not available'} 
                    {sourceList?.length > 1 && ' (Reconciled)'}
                </div>
            </div>
        );
    };

    return (
        <section className="px-8 md:px-16 py-20 bg-white">
            <h2 className="text-3xl font-bold text-center">Market Movers</h2>
            <p className="text-center text-gray-600 mt-2">Top gainers and losers today</p>

            {isLoading ? (
                <SectionLoader />
            ) : error ? (
                <SectionError />
            ) : (
                <div className="mt-12">
                    <div className="grid md:grid-cols-2 gap-8">
                        {/* Gainers */}
                        <div className="bg-gray-50 p-6 rounded-xl shadow">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xl font-semibold text-green-600">📈 Top Gainers</h3>
                                {data?.validated !== undefined && (
                                    <ValidationBadge 
                                        validated={data.validated} 
                                        validationScore={data.validationScore} 
                                        sourceList={data.sourceList} 
                                    />
                                )}
                            </div>
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b text-gray-600">
                                        <th className="py-2">Symbol</th>
                                        <th className="py-2">Name</th>
                                        <th className="py-2">Price</th>
                                        <th className="py-2">Change</th>
                                        <th className="py-2">% Change</th>
                                        <th className="py-2 text-center">Quality</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data?.gainers?.map((stock, idx) => (
                                        <tr key={idx} className="border-b hover:bg-green-50">
                                            <td className="py-2 font-semibold">{stock.symbol}</td>
                                            <td className="py-2 truncate max-w-32" title={stock.name}>
                                                {stock.name}
                                            </td>
                                            <td className="py-2">₹{stock.last?.toFixed(2) || stock.price}</td>
                                            <td className="py-2 text-green-600">
                                                +₹{stock.change?.toFixed(2)}
                                            </td>
                                            <td className="py-2 text-green-600 font-medium">
                                                +{stock.percent?.toFixed(2)}%
                                            </td>
                                            <td className="py-2 text-center">
                                                <ConsensusIndicator 
                                                    consensus={stock.consensus} 
                                                    sources={stock.sources} 
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Losers */}
                        <div className="bg-gray-50 p-6 rounded-xl shadow">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xl font-semibold text-red-600">📉 Top Losers</h3>
                                {data?.validated !== undefined && (
                                    <ValidationBadge 
                                        validated={data.validated} 
                                        validationScore={data.validationScore} 
                                        sourceList={data.sourceList} 
                                    />
                                )}
                            </div>
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b text-gray-600">
                                        <th className="py-2">Symbol</th>
                                        <th className="py-2">Name</th>
                                        <th className="py-2">Price</th>
                                        <th className="py-2">Change</th>
                                        <th className="py-2">% Change</th>
                                        <th className="py-2 text-center">Quality</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data?.losers?.map((stock, idx) => (
                                        <tr key={idx} className="border-b hover:bg-red-50">
                                            <td className="py-2 font-semibold">{stock.symbol}</td>
                                            <td className="py-2 truncate max-w-32" title={stock.name}>
                                                {stock.name}
                                            </td>
                                            <td className="py-2">₹{stock.last?.toFixed(2) || stock.price}</td>
                                            <td className="py-2 text-red-600">
                                                ₹{stock.change?.toFixed(2)}
                                            </td>
                                            <td className="py-2 text-red-600 font-medium">
                                                {stock.percent?.toFixed(2)}%
                                            </td>
                                            <td className="py-2 text-center">
                                                <ConsensusIndicator 
                                                    consensus={stock.consensus} 
                                                    sources={stock.sources} 
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Data source information */}
                    {(data?.sourceList || data?.fetchedAt) && (
                        <DataSourceInfo 
                            sourceList={data.sourceList}
                            fetchedAt={data.fetchedAt}
                            validated={data.validated}
                            validationScore={data.validationScore}
                        />
                    )}
                </div>
            )}
        </section>
    );
};

export default MarketMovers;
