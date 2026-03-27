export function createEmptyGrid() {
  return Array.from({ length: 9 }, () => Array(9).fill(0))
}

export function cloneGrid(grid) {
  return grid.map((row) => [...row])
}

export function isGridComplete(grid) {
  return grid.every((row) => row.every((cell) => cell !== 0))
}
