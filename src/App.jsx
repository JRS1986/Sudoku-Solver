import { useState, useCallback } from 'react'
import SudokuGrid from './components/SudokuGrid.jsx'
import Controls from './components/Controls.jsx'
import ResultsBar from './components/ResultsBar.jsx'
import ExamplePicker from './components/ExamplePicker.jsx'
import ImageUploader from './components/ImageUploader.jsx'
import { useSolver } from './hooks/useSolver.js'
import { createEmptyGrid, cloneGrid } from './utils/gridHelpers.js'

function App() {
  const [grid, setGrid] = useState(createEmptyGrid)
  const [originalGrid, setOriginalGrid] = useState(null)
  const [algorithm, setAlgorithm] = useState('backtracking')
  const [showExamples, setShowExamples] = useState(false)
  const { solve, status, solveTime, error } = useSolver()

  const handleCellChange = useCallback((row, col, value) => {
    setGrid((prev) => {
      const next = cloneGrid(prev)
      next[row][col] = value
      return next
    })
  }, [])

  const handleSolve = useCallback(async () => {
    const snapshot = cloneGrid(grid)
    setOriginalGrid(snapshot)
    const result = await solve(grid, algorithm)
    if (result) {
      setGrid(result)
    }
  }, [grid, algorithm, solve])

  const handleClear = useCallback(() => {
    setGrid(createEmptyGrid())
    setOriginalGrid(null)
  }, [])

  const handleLoadExample = useCallback((exampleGrid) => {
    setGrid(cloneGrid(exampleGrid))
    setOriginalGrid(null)
  }, [])

  const handleGridRecognized = useCallback((recognizedGrid) => {
    setGrid(cloneGrid(recognizedGrid))
    setOriginalGrid(null)
  }, [])

  const solving = status === 'solving'

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center px-4 py-8 sm:py-12">
      <header className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
          Sudoku Solver
        </h1>
        <p className="text-gray-500 mt-1 text-sm sm:text-base">
          Solve puzzles with Backtracking, Dancing Links, or Brute Force
        </p>
      </header>

      <main className="flex flex-col items-center gap-6 w-full">
        <SudokuGrid
          grid={grid}
          originalGrid={originalGrid}
          onCellChange={handleCellChange}
          disabled={solving}
        />

        <ResultsBar
          status={status}
          solveTime={solveTime}
          error={error}
          algorithm={algorithm}
        />

        <Controls
          algorithm={algorithm}
          onAlgorithmChange={setAlgorithm}
          onSolve={handleSolve}
          onClear={handleClear}
          onLoadExample={() => setShowExamples(true)}
          solving={solving}
        />

        <div className="w-full max-w-md border-t border-gray-200 pt-6 mt-2">
          <h2 className="text-sm font-medium text-gray-600 mb-3">Or upload an image</h2>
          <ImageUploader
            onGridRecognized={handleGridRecognized}
            disabled={solving}
          />
        </div>
      </main>

      {showExamples && (
        <ExamplePicker
          onSelect={handleLoadExample}
          onClose={() => setShowExamples(false)}
        />
      )}
    </div>
  )
}

export default App
