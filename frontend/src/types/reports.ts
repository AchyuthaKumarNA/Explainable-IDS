import type { AnalysisResult } from "./analysis";

export interface SavedReport {
  id: string;
  recordIndex: number;
  createdAt: string;
  analysis: AnalysisResult;
}