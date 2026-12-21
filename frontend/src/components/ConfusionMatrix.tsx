import { useState } from "react";

import type {
  ConfusionMatrixData,
} from "../types/evaluation";

interface Props {
  data: ConfusionMatrixData;
}

export default function ConfusionMatrix({ data }: Props) {

  const [normalized, setNormalized] = useState(false);

  const [selected, setSelected] = useState<{
    row: number;
    col: number;
  } | null>(null);

  const maxValue = Math.max(
    1,
    ...data.matrix.flat()
  );

  const shortLabel = (label: string) =>
    label.replace("Web Attack ", "Web ")
         .replace("DoS ", "");

  const getPercentage = (row: number, col: number) => {

    const total = data.matrix[row].reduce(
      (sum, value) => sum + value,
      0
    );

    return total
      ? data.matrix[row][col] / total * 100
      : 0;
  };

  const getColor = (
    value: number,
    row: number,
    col: number
  ) => {

    if (value === 0) return "#0f172a";

    const intensity = normalized
      ? getPercentage(row, col) / 100
      : value / maxValue;

    const opacity = 0.15 + intensity * 0.85;

    return row === col
      ? `rgba(34,197,94,${opacity})`
      : `rgba(239,68,68,${opacity})`;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>
          <h2 className="text-xl font-semibold text-white">
            Multiclass Confusion Matrix
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            Actual classes versus predicted classes
          </p>
        </div>

        <div className="flex bg-slate-950 rounded-lg p-1">

          <button
            onClick={() => setNormalized(false)}
            className={`px-4 py-2 rounded-md text-sm ${
              !normalized
                ? "bg-blue-600 text-white"
                : "text-slate-400"
            }`}
          >
            Count
          </button>

          <button
            onClick={() => setNormalized(true)}
            className={`px-4 py-2 rounded-md text-sm ${
              normalized
                ? "bg-blue-600 text-white"
                : "text-slate-400"
            }`}
          >
            Normalized (%)
          </button>

        </div>

      </div>

      <p className="text-center text-sm text-blue-400">
        Predicted Class →
      </p>

      <div className="overflow-x-auto">

        <table className="border-collapse text-xs mx-auto">

          <thead>

            <tr>

              <th className="p-2 text-slate-400">
                Actual Class ↓
              </th>

              {data.labels.map((label) => (

                <th
                  key={label}
                  title={label}
                  className="text-slate-400 font-normal p-1"
                >

                  <div
                    className="h-32 flex items-center justify-center"
                    style={{
                      writingMode: "vertical-rl",
                      transform: "rotate(180deg)",
                    }}
                  >
                    {shortLabel(label)}
                  </div>

                </th>

              ))}

            </tr>

          </thead>

          <tbody>

            {data.matrix.map((row, rowIndex) => (

              <tr key={rowIndex}>

                <th
                  className="text-right pr-3 text-slate-300 font-normal whitespace-nowrap"
                  title={data.labels[rowIndex]}
                >
                  {shortLabel(data.labels[rowIndex])}
                </th>

                {row.map((value, colIndex) => (

                  <td
                    key={colIndex}
                    className="border border-slate-800 p-0"
                  >

                    <button
                      onClick={() =>
                        setSelected({
                          row: rowIndex,
                          col: colIndex,
                        })
                      }
                      title={
                        `Actual: ${data.labels[rowIndex]}\n` +
                        `Predicted: ${data.labels[colIndex]}\n` +
                        `Count: ${value}\n` +
                        `Percentage: ${
                          getPercentage(
                            rowIndex,
                            colIndex
                          ).toFixed(2)
                        }%`
                      }
                      style={{
                        backgroundColor: getColor(
                          value,
                          rowIndex,
                          colIndex
                        ),
                      }}
                      className={`w-14 h-12 text-xs hover:outline hover:outline-white ${
                        selected?.row === rowIndex &&
                        selected?.col === colIndex
                          ? "outline outline-blue-400"
                          : ""
                      } ${
                        value === 0
                          ? "text-slate-600"
                          : "text-white"
                      }`}
                    >

                      {normalized
                        ? getPercentage(
                            rowIndex,
                            colIndex
                          ).toFixed(1)
                        : value}

                    </button>

                  </td>

                ))}

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      <div className="flex justify-center flex-wrap gap-6 text-sm">

        <span className="text-green-400">
          ■ Correct classification
        </span>

        <span className="text-red-400">
          ■ Incorrect classification
        </span>

        <span className="text-slate-500">
          ■ Zero records
        </span>

      </div>

      {selected && (

        <div className="bg-slate-950 border border-slate-700 rounded-lg p-5">

          <h3 className="text-white font-semibold mb-4">
            Selected Cell Details
          </h3>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

            <div>
              <p className="text-sm text-slate-400">
                Actual Class
              </p>
              <p className="text-white mt-2">
                {data.labels[selected.row]}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">
                Predicted Class
              </p>
              <p className="text-white mt-2">
                {data.labels[selected.col]}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">
                Record Count
              </p>
              <p className="text-xl font-bold text-blue-400 mt-2">
                {data.matrix[selected.row][selected.col]}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">
                Percentage of Actual Class
              </p>
              <p className="text-xl font-bold text-purple-400 mt-2">
                {getPercentage(
                  selected.row,
                  selected.col
                ).toFixed(2)}%
              </p>
            </div>

          </div>

        </div>

      )}

      <p className="text-xs text-slate-500">
        Rows represent actual classes and columns represent
        predicted classes. Select a cell to inspect its details.
        Normalized percentages are calculated independently
        for each actual class.
      </p>

    </div>
  );
}