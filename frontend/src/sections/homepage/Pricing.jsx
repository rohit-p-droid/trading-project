const plans = [
  {
    name: "Starter",
    price: "$9/mo",
    desc: "Basic tools for new traders",
    features: ["✔ Live Market Data", "✔ Top Gainers & Losers", "✔ Email Alerts"],
    highlight: false
  },
  {
    name: "Pro",
    price: "$29/mo",
    desc: "Advanced features for serious traders",
    features: [
      "✔ Everything in Starter",
      "✔ AI-Powered Predictions",
      "✔ Custom Alerts",
      "✔ Priority Support"
    ],
    highlight: true
  },
  {
    name: "Enterprise",
    price: "Custom",
    desc: "For institutions & hedge funds",
    features: ["✔ All Pro Features", "✔ API Access", "✔ Dedicated Analyst"],
    highlight: false
  }
];

const Pricing = () => {
  return (
    <section id="pricing" className="px-8 md:px-16 py-20 bg-gray-50">
      <h2 className="text-3xl font-bold text-center">Simple Pricing</h2>
      <p className="mt-2 text-center text-gray-600">
        Choose a plan that fits your trading needs
      </p>
      <div className="mt-12 grid md:grid-cols-3 gap-8">
        {plans.map((plan, idx) => (
          <div
            key={idx}
            className={`p-8 rounded-xl shadow transition ${plan.highlight
                ? "bg-blue-600 text-white transform scale-105"
                : "bg-white"
              }`}
          >
            <h3 className="text-xl font-semibold">{plan.name}</h3>
            <p className={`mt-2 ${plan.highlight ? "" : "text-gray-600"}`}>
              {plan.desc}
            </p>
            <p className="mt-4 text-3xl font-bold">{plan.price}</p>
            <ul className="mt-4 space-y-2">
              {plan.features.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
            <a
              href="#"
              className={`mt-6 block text-center px-6 py-3 rounded-lg ${plan.highlight
                  ? "bg-white text-blue-600 font-semibold hover:bg-gray-100"
                  : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
            >
              {plan.highlight ? "Choose Pro" : "Choose Plan"}
            </a>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Pricing;
