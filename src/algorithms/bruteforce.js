import { cloneGrid } from '../utils/gridHelpers.js'
import { isValidPlacement } from '../utils/validation.js'

export function solve(grid) {
  const result = cloneGrid(grid)

  const emptyCells = []
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (result[r][c] === 0) emptyCells.push([r, c])
    }
  }

  if (emptyCells.length === 0) return result

  let idx = 0
  while (idx >= 0 && idx < emptyCells.length) {
    const [row, col] = emptyCells[idx]
    let current = result[row][col]
    let placed = false

    for (let num = current + 1; num <= 9; num++) {
      if (isValidPlacement(result, row, col, num)) {
        result[row][col] = num
        placed = true
        idx++
        break
      }
    }

    if (!placed) {
      result[row][col] = 0
      idx--
    }
  }

  return idx < 0 ? null : result
}
