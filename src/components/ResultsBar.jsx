const algorithmNames = {
  backtracking: 'Backtracking',
  dlx: 'Dancing Links (DLX)',
  bruteforce: 'Brute Force',
}

export default function ResultsBar({ status, solveTime, error, algorithm }) {
  if (status === 'idle') return null

  return (
    <div
      className={`w-full max-w-md px-4 py-3 rounded-lg text-sm font-medium ${
        status === 'solved'
          ? 'bg-green-50 text-green-800 border border-green-200'
          : status === 'error'
            ? 'bg-red-50 text-red-800 border border-red-200'
            : 'bg-blue-50 text-blue-800 border border-blue-200'
      }`}
    >
      {status === 'solving' && (
        <span>Solving with {algorithmNames[algorithm]}...</span>
      )}
      {status === 'solved' && (
        <span>
          Solved with {algorithmNames[algorithm]} in{' '}
          <strong>{solveTime < 1 ? solveTime.toFixed(3) : solveTime.toFixed(1)} ms</strong>
        </span>
      )}
      {status === 'error' && <span>{error}</span>}
    </div>
  )
}
