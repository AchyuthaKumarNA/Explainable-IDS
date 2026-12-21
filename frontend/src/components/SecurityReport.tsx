import {
  FileText,
  ShieldAlert,
  ListChecks,
  TriangleAlert,
  Sparkles,
} from "lucide-react";

import type {
  SecurityReport as ReportData,
} from "../types/analysis";

interface Props {
  report: ReportData;
  generationTime: number;
}

const riskColors = {
  Low: "bg-green-500/10 text-green-400",
  Medium: "bg-yellow-500/10 text-yellow-400",
  High: "bg-orange-500/10 text-orange-400",
  Critical: "bg-red-500/10 text-red-400",
};

export default function SecurityReport({
  report,
  generationTime,
}: Props) {

  const sections = [
    {
      title: "Key Indicators",
      items: report.key_indicators,
      icon: ListChecks,
      color: "text-blue-400",
    },
    {
      title: "Potential Impact",
      items: report.potential_impact,
      icon: ShieldAlert,
      color: "text-red-400",
    },
    {
      title: "Recommended Actions",
      items: report.recommended_actions,
      icon: ListChecks,
      color: "text-green-400",
    },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">

      <div className="flex items-center justify-between flex-wrap gap-3">

        <div className="flex items-center gap-3">

          <Sparkles size={27} className="text-purple-400" />

          <div>
            <h2 className="text-xl font-semibold text-white">
              AI Security Report
            </h2>

            <p className="text-sm text-slate-400">
              Generated using Google Gemini
            </p>
          </div>

        </div>

        <span className={`px-4 py-2 rounded-lg font-medium ${
          riskColors[report.risk_level]
        }`}>
          {report.risk_level} Risk
        </span>

      </div>

      <div className="bg-slate-950 rounded-lg p-5 border border-slate-800">

        <h3 className="font-semibold text-white mb-3">
          Executive Summary
        </h3>

        <p className="text-slate-300 leading-relaxed">
          {report.summary}
        </p>

      </div>

      <div>
        <h3 className="font-semibold text-white mb-2">
          Attack Description
        </h3>

        <p className="text-slate-400 leading-relaxed">
          {report.attack_description}
        </p>
      </div>

      <div>
        <h3 className="font-semibold text-white mb-2">
          Prediction Explanation
        </h3>

        <p className="text-slate-400 leading-relaxed">
          {report.prediction_explanation}
        </p>
      </div>

      {sections.map((section) => (

        <div key={section.title}>

          <div className="flex items-center gap-2 mb-3">

            <section.icon size={20} className={section.color} />

            <h3 className="font-semibold text-white">
              {section.title}
            </h3>

          </div>

          <ul className="list-disc pl-6 space-y-2 text-slate-400">

            {section.items.map((item, index) => (
              <li key={index}>{item}</li>
            ))}

          </ul>

        </div>

      ))}

      <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-4">

        <div className="flex items-center gap-2 text-amber-400 mb-2">

          <TriangleAlert size={19} />

          <h3 className="font-medium">
            Uncertainty and Limitations
          </h3>

        </div>

        <p className="text-sm text-slate-400 leading-relaxed">
          {report.uncertainty_note}
        </p>

      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500">

        <FileText size={15} />

        Report generated in {generationTime.toFixed(2)} seconds

      </div>

      <p className="text-xs text-slate-500">
        AI-generated advisory report. Risk levels and suggested
        actions require independent security verification.
      </p>

    </div>
  );
}