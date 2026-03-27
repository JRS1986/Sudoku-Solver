import { useCallback } from 'react'

export default function SudokuGrid({ grid, originalGrid, onCellChange, disabled }) {
  const handleKeyDown = useCallback((e, row, col) => {
    const { key } = e
    let targetRow = row
    let targetCol = col

    switch (key) {
      case 'ArrowUp': targetRow = Math.max(0, row - 1); break
      case 'ArrowDown': targetRow = Math.min(8, row + 1); break
      case 'ArrowLeft': targetCol = Math.max(0, col - 1); break
      case 'ArrowRight': targetCol = Math.min(8, col + 1); break
      case 'Backspace':
      case 'Delete':
        e.preventDefault()
        if (!originalGrid || originalGrid[row][col] === 0) {
          onCellChange(row, col, 0)
        }
        return
      default: return
    }

    e.preventDefault()
    const target = document.querySelector(`[data-pos="${targetRow}-${targetCol}"]`)
    if (target) target.focus()
  }, [originalGrid, onCellChange])

  const handleInput = useCallback((e, row, col) => {
    const val = e.target.value
    if (val === '') {
      onCellChange(row, col, 0)
      return
    }
    const num = parseInt(val.slice(-1), 10)
    if (num >= 1 && num <= 9) {
      onCellChange(row, col, num)
    }
    // Reset input value to show only current grid value (handled by controlled component)
  }, [onCellChange])

  return (
    <div className="inline-grid grid-cols-9 border-2 border-gray-800 rounded-lg overflow-hidden">
      {grid.map((row, r) =>
        row.map((cell, c) => {
          const isOriginal = originalGrid && originalGrid[r][c] !== 0
          const isSolved = originalGrid && originalGrid[r][c] === 0 && cell !== 0

          // Border classes for 3x3 box separation
          const borderClasses = [
            c % 3 === 0 && c !== 0 ? 'border-l-2 border-l-gray-800' : 'border-l border-l-gray-300',
            r % 3 === 0 && r !== 0 ? 'border-t-2 border-t-gray-800' : 'border-t border-t-gray-300',
          ].join(' ')

          const bgClass = isOriginal
            ? 'bg-indigo-50 text-indigo-900 font-bold'
            : isSolved
              ? 'bg-green-50 text-green-800 font-semibold'
              : 'bg-white text-gray-700'

          return (
            <input
              key={`${r}-${c}`}
              data-pos={`${r}-${c}`}
              type="text"
              inputMode="numeric"
              value={cell === 0 ? '' : cell}
              onChange={(e) => handleInput(e, r, c)}
              onKeyDown={(e) => handleKeyDown(e, r, c)}
              disabled={disabled || isOriginal}
              className={`w-10 h-10 sm:w-12 sm:h-12 text-center text-lg sm:text-xl
                outline-none focus:ring-2 focus:ring-indigo-400 focus:z-10
                disabled:cursor-default transition-colors
                ${borderClasses} ${bgClass}`}
            />
          )
        })
      )}
    </div>
  )
}
