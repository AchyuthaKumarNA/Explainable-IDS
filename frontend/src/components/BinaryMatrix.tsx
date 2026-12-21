import type {
  BinaryConfusionMatrix,
} from "../types/evaluation";

interface Props {
  data: BinaryConfusionMatrix;
}

export default function BinaryMatrix({ data }: Props) {

  const total =
    data.true_negatives +
    data.false_positives +
    data.false_negatives +
    data.true_positives;

  const accuracy = total
    ? (
        (data.true_negatives + data.true_positives) /
        total
      ) * 100
    : 0;

  const cells = [
    {
      title: "True Negative",
      short: "TN",
      value: data.true_negatives,
      description: "Normal correctly identified",
      correct: true,
    },
    {
      title: "False Positive",
      short: "FP",
      value: data.false_positives,
      description: "Normal classified as attack",
      correct: false,
    },
    {
      title: "False Negative",
      short: "FN",
      value: data.false_negatives,
      description: "Attack classified as normal",
      correct: false,
    },
    {
      title: "True Positive",
      short: "TP",
      value: data.true_positives,
      description: "Attack correctly detected",
      correct: true,
    },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">

      <div>
        <h2 className="text-xl font-semibold text-white">
          Binary Confusion Matrix
        </h2>

        <p className="text-sm text-slate-400 mt-1">
          Normal versus malicious traffic detection
        </p>
      </div>

      <div className="grid grid-cols-[85px_1fr_1fr] gap-3">

        <div />

        <p className="text-center text-sm text-slate-400">
          Predicted Normal
        </p>

        <p className="text-center text-sm text-slate-400">
          Predicted Attack
        </p>

        <div className="flex items-center text-sm text-slate-400">
          Actual Normal
        </div>

        {cells.slice(0, 2).map((cell) => (

          <div
            key={cell.short}
            className={`rounded-xl p-5 text-center border ${
              cell.correct
                ? "bg-green-500/10 border-green-500/30"
                : "bg-red-500/10 border-red-500/30"
            }`}
          >

            <p className="text-sm text-slate-400">
              {cell.title} ({cell.short})
            </p>

            <p className={`text-3xl font-bold mt-3 ${
              cell.correct
                ? "text-green-400"
                : "text-red-400"
            }`}>
              {cell.value.toLocaleString()}
            </p>

            <p className="text-xs text-slate-500 mt-2">
              {cell.description}
            </p>

          </div>

        ))}

        <div className="flex items-center text-sm text-slate-400">
          Actual Attack
        </div>

        {cells.slice(2).map((cell) => (

          <div
            key={cell.short}
            className={`rounded-xl p-5 text-center border ${
              cell.correct
                ? "bg-green-500/10 border-green-500/30"
                : "bg-red-500/10 border-red-500/30"
            }`}
          >

            <p className="text-sm text-slate-400">
              {cell.title} ({cell.short})
            </p>

            <p className={`text-3xl font-bold mt-3 ${
              cell.correct
                ? "text-green-400"
                : "text-red-400"
            }`}>
              {cell.value.toLocaleString()}
            </p>

            <p className="text-xs text-slate-500 mt-2">
              {cell.description}
            </p>

          </div>

        ))}

      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <div className="bg-slate-950 rounded-lg p-4">
          <p className="text-sm text-slate-400">
            Binary Accuracy
          </p>
          <p className="text-2xl font-bold text-green-400 mt-2">
            {accuracy.toFixed(2)}%
          </p>
        </div>

        <div className="bg-slate-950 rounded-lg p-4">
          <p className="text-sm text-slate-400">
            Attack Detection Rate
          </p>
          <p className="text-2xl font-bold text-green-400 mt-2">
            {data.attack_detection_rate.toFixed(2)}%
          </p>
        </div>

        <div className="bg-slate-950 rounded-lg p-4">
          <p className="text-sm text-slate-400">
            False Positive Rate
          </p>
          <p className="text-2xl font-bold text-amber-400 mt-2">
            {data.false_positive_rate.toFixed(2)}%
          </p>
        </div>

      </div>

    </div>
  );
}