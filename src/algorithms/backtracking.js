import { cloneGrid } from '../utils/gridHelpers.js'
import { isValidPlacement } from '../utils/validation.js'

export function solve(grid) {
  const result = cloneGrid(grid)
  return backtrack(result) ? result : null
}

function backtrack(grid) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (isValidPlacement(grid, row, col, num)) {
            grid[row][col] = num
            if (backtrack(grid)) return true
            grid[row][col] = 0
          }
        }
        return false
      }
    }
  }
  return true
}
