import config from "../../config";

const features = [
  {
    title: "📈 Real-Time Data",
    desc: "Get instant access to live stock prices, top gainers, and losers updated every second."
  },
  {
    title: "🤖 AI-Powered Insights",
    desc: "Leverage AI models to detect patterns, predict movements, and optimize your trading strategies."
  },
  {
    title: "🔔 Smart Alerts",
    desc: "Set custom alerts for price changes, volume spikes, and news sentiment analysis."
  }
];

const Features = () => {
  return (
    <section id="features" className="px-8 md:px-16 py-20 bg-white">
      <h2 className="text-3xl font-bold text-center">Why Choose {config.APP_NAME}?</h2>
      <div className="mt-12 grid md:grid-cols-3 gap-10">
        {features.map((f, idx) => (
          <div
            key={idx}
            className="bg-gray-50 p-6 rounded-xl shadow hover:shadow-lg transition"
          >
            <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
            <p className="text-gray-600">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Features;
