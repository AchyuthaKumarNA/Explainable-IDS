import type {
  MisclassifiedRecord,
  AnalyzedError,
  ErrorType,
  ConfusedPair,
} from "../types/errors";


export function getErrorType(
  record: MisclassifiedRecord
): ErrorType {

  const actual = record["Actual Label"];
  const predicted = record["Predicted Label"];

  if (actual === "BENIGN" && predicted !== "BENIGN") {
    return "False Positive";
  }

  if (actual !== "BENIGN" && predicted === "BENIGN") {
    return "False Negative";
  }

  return "Attack Subtype Error";
}


export function analyzeErrors(
  records: MisclassifiedRecord[]
): AnalyzedError[] {

  return records.map((record) => ({
    ...record,
    error_type: getErrorType(record),
  }));
}


export function getConfusedPairs(
  records: AnalyzedError[]
): ConfusedPair[] {

  const pairs = new Map<string, ConfusedPair>();

  records.forEach((record) => {

    const actual = record["Actual Label"];
    const predicted = record["Predicted Label"];

    const key = JSON.stringify([actual, predicted]);

    const existing = pairs.get(key);

    if (existing) {

      existing.count += 1;

    } else {

      pairs.set(key, {
        actual,
        predicted,
        count: 1,
      });

    }
  });

  return Array.from(pairs.values()).sort(
    (a, b) => b.count - a.count
  );
}


export function getConfidenceDistribution(
  records: AnalyzedError[]
) {

  const ranges = [
    { range: "0–20%", min: 0, max: 20 },
    { range: "20–40%", min: 20, max: 40 },
    { range: "40–60%", min: 40, max: 60 },
    { range: "60–80%", min: 60, max: 80 },
    { range: "80–90%", min: 80, max: 90 },
    { range: "90–100%", min: 90, max: 101 },
  ];

  return ranges.map((range) => ({

    range: range.range,

    count: records.filter((record) => {

      const confidence = record["Confidence (%)"];

      return (
        confidence >= range.min &&
        confidence < range.max
      );

    }).length,

  }));
}