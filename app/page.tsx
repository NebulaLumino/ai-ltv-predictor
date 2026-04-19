"use client";
import { useState } from "react";

export default function LtvPredictorPage() {
  const [customerData, setCustomerData] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!customerData.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerData }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">💰</span>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-400 to-yellow-400 bg-clip-text text-transparent">
              AI Customer Lifetime Value Predictor
            </h1>
          </div>
          <p className="text-gray-400 text-sm">
            Submit customer data and get AI-generated LTV predictions, segment analysis, feature importance, and retention strategies.
          </p>
        </div>

        <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 mb-8">
          <label className="block text-sm font-medium text-gray-300 mb-2">Customer Data</label>
          <textarea
            className="w-full h-44 bg-gray-900/80 border border-gray-600 rounded-xl p-4 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none font-mono"
            placeholder={`customer_id,purchase_count,avg_order_value,tenure_days,churn_score,revenue\nC001,45,128.50,890,0.12,5782\nC002,12,89.00,234,0.45,1068\n...`}
            value={customerData}
            onChange={(e) => setCustomerData(e.target.value)}
          />
          <button
            onClick={generate}
            disabled={loading}
            className="mt-4 px-6 py-3 bg-amber-600 hover:bg-amber-500 disabled:bg-amber-800 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all"
          >
            {loading ? "⏳ Predicting LTV..." : "🔮 Predict Customer LTV"}
          </button>
          {error && <p className="mt-3 text-red-400 text-sm">⚠️ {error}</p>}
        </div>

        {result && (
          <div className="space-y-6">
            {result.modelSummary && (
              <div className="bg-amber-950/40 border border-amber-800/50 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-amber-300 mb-3">🤖 Model Summary</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-900/60 rounded-xl p-3">
                    <p className="text-xs text-gray-500">Algorithm</p>
                    <p className="text-sm font-semibold text-amber-200">{result.modelSummary.algorithm}</p>
                  </div>
                  <div className="bg-gray-900/60 rounded-xl p-3">
                    <p className="text-xs text-gray-500">Prediction Horizon</p>
                    <p className="text-sm font-semibold text-amber-200">{result.modelSummary.predictionHorizon}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 mt-3">
                  {(result.modelSummary.inputFeatures || []).map((f: string, i: number) => (
                    <span key={i} className="text-xs bg-amber-900/40 text-amber-300 px-2 py-0.5 rounded-full">{f}</span>
                  ))}
                </div>
              </div>
            )}

            {result.ltvEstimates && (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-amber-300 mb-4">💎 LTV Estimates by Segment</h3>
                <div className="space-y-3">
                  {result.ltvEstimates.map((s: any, i: number) => (
                    <div key={i} className="bg-gray-900/60 border border-gray-700 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-amber-200">{s.segment}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${s.growthPotential === "high" ? "bg-green-900 text-green-300" : s.growthPotential === "medium" ? "bg-yellow-900 text-yellow-300" : "bg-red-900 text-red-300"}`}>{s.growthPotential} potential</span>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="text-center">
                          <p className="text-xs text-gray-500">Avg LTV</p>
                          <p className="text-lg font-bold text-amber-400">${s.avgLtv?.toLocaleString()}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-500">Median LTV</p>
                          <p className="text-sm font-semibold text-gray-300">${s.medianLtv?.toLocaleString()}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-500">Customers</p>
                          <p className="text-sm font-semibold text-gray-300">{s.customerCount?.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.featureImportance && (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-amber-300 mb-4">📊 Feature Importance</h3>
                <div className="space-y-2">
                  {result.featureImportance.map((f: any, i: number) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-sm text-gray-300 w-44 truncate">{f.feature}</span>
                      <div className="flex-1 bg-gray-700 rounded-full h-4">
                        <div className="h-4 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400" style={{ width: `${f.importance * 100}%` }} />
                      </div>
                      <span className={`text-xs w-16 text-right ${f.direction === "positive" ? "text-green-400" : "text-red-400"}`}>{f.direction}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.recommendations && (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-amber-300 mb-4">🎯 Recommendations</h3>
                <ol className="space-y-2">
                  {result.recommendations.map((r: string, i: number) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-300">
                      <span className="text-amber-400 font-bold">{i + 1}.</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
