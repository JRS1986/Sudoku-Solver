export function isValidPlacement(grid, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (i !== col && grid[row][i] === num) return false
    if (i !== row && grid[i][col] === num) return false
  }

  const boxRow = Math.floor(row / 3) * 3
  const boxCol = Math.floor(col / 3) * 3
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if (r !== row && c !== col && grid[r][c] === num) return false
    }
  }

  return true
}

export function isValidGrid(grid) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] !== 0) {
        if (!isValidPlacement(grid, r, c, grid[r][c])) return false
      }
    }
  }
  return true
}
