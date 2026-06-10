import Link from "next/link";

const apps = [
  {
    href: "/estimator",
    title: "Property Value Estimator",
    subtitle: "App 1 — Python / FastAPI",
    description:
      "Input property details and get instant price predictions powered by our Linear Regression model. Supports single and batch predictions, history tracking, and side-by-side comparison.",
    features: ["Single & batch predictions", "Prediction history", "Comparison view", "CSV upload"],
    color: "blue",
  },
  {
    href: "/market",
    title: "Property Market Analysis",
    subtitle: "App 2 — Java / Spring Boot",
    description:
      "Explore the housing market with interactive charts, price distributions, trend analysis, and what-if scenarios. Export filtered data to CSV or PDF.",
    features: ["Market dashboard", "Price trends & distribution", "What-if analysis", "CSV & PDF export"],
    color: "emerald",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-12">
      {/* Hero */}
      <div className="text-center space-y-4 py-8">
        <h1 className="text-4xl font-bold text-white">
          Housing Price Intelligence Portal
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          A unified portal combining a Python-powered property estimator and a
          Java-powered market analysis dashboard — both backed by an ML regression model.
        </p>
      </div>

      {/* App Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {apps.map((app) => (
          <Link
            key={app.href}
            href={app.href}
            className="group block bg-slate-800 border border-slate-700 rounded-2xl p-6 hover:border-blue-500 transition-all hover:shadow-lg hover:shadow-blue-500/10"
          >
            <div className="space-y-4">
              <div>
                <span className={`text-xs font-semibold uppercase tracking-wider text-${app.color}-400`}>
                  {app.subtitle}
                </span>
                <h2 className="text-xl font-bold text-white mt-1 group-hover:text-blue-400 transition-colors">
                  {app.title}
                </h2>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">{app.description}</p>
              <ul className="space-y-1">
                {app.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                    <span className={`w-1.5 h-1.5 rounded-full bg-${app.color}-400`} />
                    {f}
                  </li>
                ))}
              </ul>
              <div className={`text-${app.color}-400 text-sm font-medium group-hover:underline`}>
                Open app →
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Tech Stack */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
          Tech Stack
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Frontend", value: "Next.js 14 + Tailwind" },
            { label: "ML Model", value: "Python + scikit-learn" },
            { label: "App 1 API", value: "Python + FastAPI" },
            { label: "App 2 API", value: "Java 21 + Spring Boot" },
          ].map((t) => (
            <div key={t.label} className="text-center">
              <div className="text-xs text-slate-500 uppercase tracking-wider">{t.label}</div>
              <div className="text-sm font-medium text-slate-200 mt-1">{t.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
