import { HomeFooter, HomeNavbar } from "../components";
import { Hero, Pricing, Features, TopIndices, MarketMovers, SearchStocks } from "../sections";

const Homepage = () => {
    return (
        <div className="bg-gray-50 text-gray-900">
            <HomeNavbar />
            <Hero />
            <TopIndices />
            <MarketMovers />
            <SearchStocks />
            <Features />
            <Pricing />
            <HomeFooter />
        </div>
    )
}

export default Homepage