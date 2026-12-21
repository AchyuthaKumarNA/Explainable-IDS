import type { BatchPrediction } from "../types/batch";

function escapeCSV(value: unknown): string {
  let text = String(value ?? "");

  // Prevent spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

export function exportPredictions(
  predictions: BatchPrediction[]
) {

  const headers = [
    "Record Index",
    "Predicted Label",
    "Confidence (%)",
    "Status",
    "Low Confidence",
    "Actual Label",
    "Correct Prediction",
  ];

  const rows = predictions.map((item, index) => [
    index,
    item.attack_type,
    item.confidence.toFixed(4),
    item.status,
    item.low_confidence,
    item.actual_label ?? "",
    item.correct_prediction ?? "",
  ]);

  const csv = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) => row.map(escapeCSV).join(",")),
  ].join("\r\n");

  const blob = new Blob(
    ["\uFEFF", csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "batch_predictions.csv";

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}