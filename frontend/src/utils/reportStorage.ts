import type { SavedReport } from "../types/reports";

const STORAGE_KEY = "explainable_ids_reports";

export function loadReports(): SavedReport[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return [];

    const reports = JSON.parse(stored);

    return Array.isArray(reports) ? reports : [];

  } catch {
    return [];
  }
}

export function saveReports(reports: SavedReport[]) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(reports)
  );
}