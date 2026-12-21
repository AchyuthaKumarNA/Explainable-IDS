import type { ShapContribution } from "../types/analysis";

interface Props {
  contributions: ShapContribution[];
  baseValue: number;
  modelOutput: number;
}

export default function ShapWaterfall({
  contributions,
  baseValue,
  modelOutput,
}: Props) {

  const displayedTotal = contributions.reduce(
    (sum, item) => sum + item["SHAP Value"],
    0
  );

  const remainingContribution =
    modelOutput - baseValue - displayedTotal;

  const features = [
    ...contributions.map((item) => ({
      name: item.Feature,
      value: item["SHAP Value"],
    })),
    {
      name: "Other features",
      value: remainingContribution,
    },
  ];

  let cumulative = baseValue;

  const steps = features.map((feature) => {

    const start = cumulative;

    cumulative += feature.value;

    return {
      ...feature,
      start,
      end: cumulative,
    };
  });

  const allValues = [
    0,
    baseValue,
    modelOutput,
    ...steps.flatMap((step) => [
      step.start,
      step.end,
    ]),
  ];

  const min = Math.min(...allValues) - 0.5;
  const max = Math.max(...allValues) + 0.5;

  const width = 950;
  const left = 230;
  const right = 100;
  const chartWidth = width - left - right;

  const rowHeight = 42;
  const top = 55;

  const height =
    top + (steps.length + 2) * rowHeight + 50;

  const scale = (value: number) =>
    left + ((value - min) / (max - min)) * chartWidth;

  const ticks = Array.from(
    { length: 6 },
    (_, i) => min + (max - min) * i / 5
  );


  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

      <h2 className="text-xl font-semibold text-white">
        SHAP Waterfall Chart
      </h2>

      <p className="text-sm text-slate-400 mt-2 mb-5">
        Cumulative feature contributions from the baseline
        to the final raw model output.
      </p>

      <div className="flex flex-wrap gap-5 text-sm mb-5">

        <span className="text-green-400">
          ■ Positive contribution
        </span>

        <span className="text-red-400">
          ■ Negative contribution
        </span>

        <span className="text-blue-400">
          ■ Baseline and final score
        </span>

      </div>

      <div className="overflow-x-auto">

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[700px]"
          role="img"
          aria-label="SHAP cumulative waterfall chart"
        >

          {/* Grid lines */}

          {ticks.map((tick, i) => (

            <g key={i}>

              <line
                x1={scale(tick)}
                x2={scale(tick)}
                y1={30}
                y2={height - 40}
                stroke="#334155"
                strokeDasharray="4 4"
              />

              <text
                x={scale(tick)}
                y={height - 20}
                fill="#94a3b8"
                fontSize={12}
                textAnchor="middle"
              >
                {tick.toFixed(2)}
              </text>

            </g>

          ))}


          {/* Zero reference */}

          <line
            x1={scale(0)}
            x2={scale(0)}
            y1={30}
            y2={height - 40}
            stroke="#64748b"
          />


          {/* Baseline */}

          <text
            x={left - 15}
            y={top + 18}
            textAnchor="end"
            fill="#e2e8f0"
            fontSize={13}
          >
            Base Value
          </text>

          <rect
            x={Math.min(scale(0), scale(baseValue))}
            y={top}
            width={Math.max(
              1,
              Math.abs(scale(baseValue) - scale(0))
            )}
            height={25}
            rx={4}
            fill="#3b82f6"
          />

          <text
            x={width - 15}
            y={top + 18}
            textAnchor="end"
            fill="#60a5fa"
            fontSize={13}
          >
            {baseValue.toFixed(4)}
          </text>


          {/* Feature contributions */}

          {steps.map((step, index) => {

            const y = top + (index + 1) * rowHeight;

            const color =
              step.value >= 0 ? "#22c55e" : "#ef4444";

            return (

              <g key={step.name}>

                <text
                  x={left - 15}
                  y={y + 18}
                  textAnchor="end"
                  fill="#cbd5e1"
                  fontSize={12}
                >
                  {step.name}
                </text>

                <line
                  x1={scale(step.start)}
                  x2={scale(step.start)}
                  y1={y - rowHeight + 25}
                  y2={y}
                  stroke="#64748b"
                  strokeDasharray="3 3"
                />

                <rect
                  x={Math.min(
                    scale(step.start),
                    scale(step.end)
                  )}
                  y={y}
                  width={Math.max(
                    1,
                    Math.abs(
                      scale(step.end) - scale(step.start)
                    )
                  )}
                  height={25}
                  rx={3}
                  fill={color}
                >

                  <title>
                    {`${step.name}: ${step.value.toFixed(6)}`}
                  </title>

                </rect>

                <text
                  x={width - 15}
                  y={y + 18}
                  textAnchor="end"
                  fill={color}
                  fontSize={13}
                >
                  {step.value >= 0 ? "+" : ""}
                  {step.value.toFixed(4)}
                </text>

              </g>

            );
          })}


          {/* Final model output */}

          <line
            x1={scale(modelOutput)}
            x2={scale(modelOutput)}
            y1={top + steps.length * rowHeight + 25}
            y2={top + (steps.length + 1) * rowHeight}
            stroke="#64748b"
            strokeDasharray="3 3"
          />

          <text
            x={left - 15}
            y={top + (steps.length + 1) * rowHeight + 18}
            textAnchor="end"
            fill="#ffffff"
            fontWeight="bold"
            fontSize={13}
          >
            Final Model Output
          </text>

          <rect
            x={Math.min(scale(0), scale(modelOutput))}
            y={top + (steps.length + 1) * rowHeight}
            width={Math.max(
              1,
              Math.abs(scale(modelOutput) - scale(0))
            )}
            height={25}
            rx={4}
            fill="#3b82f6"
          />

          <text
            x={width - 15}
            y={top + (steps.length + 1) * rowHeight + 18}
            textAnchor="end"
            fill="#60a5fa"
            fontWeight="bold"
            fontSize={13}
          >
            {modelOutput.toFixed(4)}
          </text>

        </svg>

      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 text-center mt-5">

        <p className="text-sm text-slate-400">
          Baseline + Total Feature Contributions = Model Output
        </p>

        <p className="text-lg font-semibold text-purple-400 mt-2">

          {baseValue.toFixed(4)}
          {" + "}
          {(modelOutput - baseValue).toFixed(4)}
          {" = "}
          {modelOutput.toFixed(4)}

        </p>

      </div>

      <p className="text-xs text-slate-500 mt-4">
        Other features represents the combined contribution
        of features not individually displayed. All values
        are raw model scores, not percentages.
      </p>

    </div>
  );
}