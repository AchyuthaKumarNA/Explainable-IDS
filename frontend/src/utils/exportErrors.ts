import type {
  AnalyzedError,
} from "../types/errors";


export function exportErrors(
  records: AnalyzedError[]
) {

  const headers = [
    "Record Index",
    "Actual Label",
    "Predicted Label",
    "Confidence (%)",
    "Error Type",
    "Status",
  ];

  const escapeCSV = (value: string | number) =>
    `"${String(value).replace(/"/g, '""')}"`;

  const rows = records.map((record) => [

    record.record_index,
    record["Actual Label"],
    record["Predicted Label"],
    record["Confidence (%)"].toFixed(4),
    record.error_type,
    record.Status,

  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCSV).join(","))
    .join("\r\n");

  const blob = new Blob(
    ["\uFEFF", csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "misclassified_records.csv";

  document.body.appendChild(link);

  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}