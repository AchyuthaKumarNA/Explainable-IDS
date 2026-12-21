import type { SavedReport } from "../types/reports";

export function exportReport(saved: SavedReport) {

  const analysis = saved.analysis;
  const report = analysis.security_report;

  if (!report) return;

  const content = `
EXPLAINABLE NETWORK INTRUSION DETECTION SYSTEM
AI SECURITY REPORT
=============================================

Report ID: ${saved.id}
Record Index: ${saved.recordIndex}
Generated At: ${new Date(saved.createdAt).toLocaleString()}

CLASSIFICATION DETAILS
---------------------------------------------
Model: XGBoost
Predicted Class: ${analysis.prediction.attack_type}
Actual Class: ${analysis.actual_label}
Confidence: ${analysis.prediction.confidence.toFixed(4)}%
Traffic Status: ${analysis.prediction.status}
Risk Level: ${report.risk_level}
Correct Prediction: ${analysis.correct_prediction ? "Yes" : "No"}

EXECUTIVE SUMMARY
---------------------------------------------
${report.summary}

ATTACK DESCRIPTION
---------------------------------------------
${report.attack_description}

PREDICTION EXPLANATION
---------------------------------------------
${report.prediction_explanation}

KEY INDICATORS
---------------------------------------------
${report.key_indicators.map(
  (item, i) => `${i + 1}. ${item}`
).join("\n")}

SHAP FEATURE CONTRIBUTIONS
---------------------------------------------
${analysis.shap_explanation.map(
  (item, i) =>
    `${i + 1}. ${item.Feature}
   Feature Value: ${item["Feature Value"]}
   SHAP Value: ${item["SHAP Value"].toFixed(6)}
   Impact: ${item.Impact}`
).join("\n\n")}

Base Value: ${analysis.base_value.toFixed(6)}
Model Output: ${analysis.model_output.toFixed(6)}

POTENTIAL IMPACT
---------------------------------------------
${report.potential_impact.map(
  (item, i) => `${i + 1}. ${item}`
).join("\n")}

RECOMMENDED ACTIONS
---------------------------------------------
${report.recommended_actions.map(
  (item, i) => `${i + 1}. ${item}`
).join("\n")}

UNCERTAINTY AND LIMITATIONS
---------------------------------------------
${report.uncertainty_note}

PERFORMANCE
---------------------------------------------
Prediction and SHAP:
${analysis.performance.prediction_and_shap_seconds.toFixed(4)} seconds

Report Generation:
${analysis.performance.report_generation_seconds.toFixed(4)} seconds

Total Execution Time:
${analysis.performance.total_seconds.toFixed(4)} seconds

DISCLAIMER
---------------------------------------------
This report was generated using XGBoost, SHAP
and Google Gemini.

Model predictions and AI-generated recommendations
require independent security verification.

SHAP values represent raw model contributions,
not probabilities or percentages.
`.trim();

  const blob = new Blob(
    [content],
    { type: "text/plain;charset=utf-8" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download =
    `security_report_${saved.recordIndex}_${saved.id.slice(0, 8)}.txt`;

  document.body.appendChild(link);

  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}