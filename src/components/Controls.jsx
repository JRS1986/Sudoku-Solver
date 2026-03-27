const algorithms = [
  { value: 'backtracking', label: 'Backtracking', desc: 'Recursive constraint-checking' },
  { value: 'dlx', label: 'Dancing Links (DLX)', desc: "Knuth's Algorithm X" },
  { value: 'bruteforce', label: 'Brute Force', desc: 'Exhaustive search' },
]

export default function Controls({
  algorithm,
  onAlgorithmChange,
  onSolve,
  onClear,
  onLoadExample,
  solving,
}) {
  return (
    <div className="flex flex-col gap-3 w-full max-w-md">
      <div className="flex flex-col gap-1">
        <label htmlFor="algorithm" className="text-sm font-medium text-gray-600">
          Algorithm
        </label>
        <select
          id="algorithm"
          value={algorithm}
          onChange={(e) => onAlgorithmChange(e.target.value)}
          disabled={solving}
          className="px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-800
            focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none
            disabled:opacity-50 transition-colors"
        >
          {algorithms.map((a) => (
            <option key={a.value} value={a.value}>
              {a.label} — {a.desc}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-2">
        <button
          onClick={onSolve}
          disabled={solving}
          className="flex-1 px-4 py-2.5 bg-indigo-600 text-white font-medium rounded-lg
            hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50
            disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          {solving ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Solving...
            </span>
          ) : 'Solve'}
        </button>

        <button
          onClick={onClear}
          disabled={solving}
          className="px-4 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg
            hover:bg-gray-50 active:bg-gray-100 disabled:opacity-50
            disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          Clear
        </button>

        <button
          onClick={onLoadExample}
          disabled={solving}
          className="px-4 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg
            hover:bg-gray-50 active:bg-gray-100 disabled:opacity-50
            disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          Examples
        </button>
      </div>
    </div>
  )
}
