import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const { customerData } = await request.json();
  if (!customerData) return Response.json({ error: "Customer data required" }, { status: 400 });

  const systemPrompt = `You are an expert data scientist specializing in customer lifetime value prediction. Return ONLY valid JSON: {
  "modelSummary": {"algorithm": "string", "inputFeatures": ["f1"], "targetVariable": "string", "predictionHorizon": "string", "modelStrengths": ["s1"], "modelLimitations": ["l1"]},
  "ltvEstimates": [{"segment": "string", "avgLtv": number, "medianLtv": number, "confidenceInterval": [number, number], "customerCount": number, "growthPotential": "high|medium|low"}],
  "segmentAnalysis": [{"segment": "string", "characteristics": ["c1"], "avgOrderValue": number, "purchaseFrequency": number, "churnRisk": "low|medium|high", "recommendedRetentionStrategy": "string"}],
  "featureImportance": [{"feature": "string", "importance": number, "direction": "positive|negative", "interpretation": "string"}],
  "cohortInsights": [{"cohort": "string", "retentionRate": number, "avgRevenuePerUser": number, "ltvProjection": number}],
  "recommendations": ["rec1", "rec2", "rec3", "rec4"],
  "riskFactors": ["risk1", "risk2", "risk3"],
  "dashboardMetrics": [{"metric": "string", "value": number, "unit": "string", "trend": "up|down"}]
}`;

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: `Predict customer lifetime value from this data:\n\n${customerData}` },
  ];

  const apiKey = process.env.OPENAI_API_KEY;
  const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: "deepseek-chat", messages, temperature: 0.3 }),
  });

  if (!response.ok) return Response.json({ error: await response.text() }, { status: response.status });
  const data = await response.json();
  const content = data.choices?.[0]?.message?.content ?? "";
  try {
    return Response.json(JSON.parse(content));
  } catch {
    return Response.json({ raw: content });
  }
}
