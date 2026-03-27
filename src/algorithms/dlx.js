import { cloneGrid } from '../utils/gridHelpers.js'

const SIZE = 9
const BOX = 3
const ROWS = SIZE * SIZE * SIZE // 729 candidate rows
const COLS = SIZE * SIZE * 4 // 324 constraint columns

export function solve(grid) {
  const result = cloneGrid(grid)
  const dlx = new DLX()
  dlx.build(result)
  const solution = dlx.search()
  if (!solution) return null

  for (const { row, col, num } of solution) {
    result[row][col] = num
  }
  return result
}

class DLX {
  constructor() {
    // Parallel arrays for doubly-linked toroidal structure
    // Max nodes: header (1) + column headers (COLS) + up to ROWS * 4 data nodes
    const maxNodes = 1 + COLS + ROWS * 4
    this.left = new Int32Array(maxNodes)
    this.right = new Int32Array(maxNodes)
    this.up = new Int32Array(maxNodes)
    this.down = new Int32Array(maxNodes)
    this.col = new Int32Array(maxNodes)
    this.rowId = new Int32Array(maxNodes) // encodes (row, col, num)
    this.colSize = new Int32Array(COLS + 1)
    this.nodeCount = 0
    this.root = 0
    this.solution = []
  }

  newNode() {
    const id = this.nodeCount++
    this.left[id] = id
    this.right[id] = id
    this.up[id] = id
    this.down[id] = id
    this.col[id] = id
    this.rowId[id] = -1
    return id
  }

  // Insert node to the left of `target` in the horizontal list
  insertLeft(node, target) {
    this.left[node] = this.left[target]
    this.right[node] = target
    this.right[this.left[target]] = node
    this.left[target] = node
  }

  // Insert node above `target` in the vertical list
  insertUp(node, target) {
    this.up[node] = this.up[target]
    this.down[node] = target
    this.down[this.up[target]] = node
    this.up[target] = node
    this.col[node] = this.col[target]
    this.colSize[this.col[target]]++
  }

  build(grid) {
    // Create root
    this.root = this.newNode()

    // Create column headers
    const colHeaders = new Array(COLS)
    for (let c = 0; c < COLS; c++) {
      const header = this.newNode()
      colHeaders[c] = header
      this.col[header] = header
      this.colSize[header] = 0
      this.insertLeft(header, this.root)
    }

    // Constraint column indices:
    // Cell constraint:   row * 9 + col          (0..80)
    // Row constraint:    81 + row * 9 + (num-1) (81..161)
    // Col constraint:    162 + col * 9 + (num-1) (162..242)
    // Box constraint:    243 + box * 9 + (num-1) (243..323)

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const box = Math.floor(r / BOX) * BOX + Math.floor(c / BOX)
        const lo = grid[r][c] === 0 ? 1 : grid[r][c]
        const hi = grid[r][c] === 0 ? 9 : grid[r][c]

        for (let num = lo; num <= hi; num++) {
          const candidateId = r * 81 + c * 9 + (num - 1)

          const constraints = [
            r * SIZE + c,              // cell
            81 + r * SIZE + (num - 1), // row-digit
            162 + c * SIZE + (num - 1), // col-digit
            243 + box * SIZE + (num - 1), // box-digit
          ]

          let firstNode = -1
          for (const colIdx of constraints) {
            const node = this.newNode()
            this.rowId[node] = candidateId
            this.insertUp(node, colHeaders[colIdx])
            if (firstNode === -1) {
              firstNode = node
            } else {
              this.insertLeft(node, firstNode)
            }
          }
        }
      }
    }
  }

  cover(colHeader) {
    this.right[this.left[colHeader]] = this.right[colHeader]
    this.left[this.right[colHeader]] = this.left[colHeader]

    let r = this.down[colHeader]
    while (r !== colHeader) {
      let j = this.right[r]
      while (j !== r) {
        this.down[this.up[j]] = this.down[j]
        this.up[this.down[j]] = this.up[j]
        this.colSize[this.col[j]]--
        j = this.right[j]
      }
      r = this.down[r]
    }
  }

  uncover(colHeader) {
    let r = this.up[colHeader]
    while (r !== colHeader) {
      let j = this.left[r]
      while (j !== r) {
        this.colSize[this.col[j]]++
        this.down[this.up[j]] = j
        this.up[this.down[j]] = j
        j = this.left[j]
      }
      r = this.up[r]
    }

    this.right[this.left[colHeader]] = colHeader
    this.left[this.right[colHeader]] = colHeader
  }

  search() {
    if (this.right[this.root] === this.root) {
      // All constraints satisfied — decode solution
      return this.solution.map((candidateId) => ({
        row: Math.floor(candidateId / 81),
        col: Math.floor((candidateId % 81) / 9),
        num: (candidateId % 9) + 1,
      }))
    }

    // Choose column with minimum size (MRV heuristic)
    let minSize = Infinity
    let chosenCol = -1
    let c = this.right[this.root]
    while (c !== this.root) {
      if (this.colSize[c] < minSize) {
        minSize = this.colSize[c]
        chosenCol = c
      }
      c = this.right[c]
    }

    if (minSize === 0) return null

    this.cover(chosenCol)

    let r = this.down[chosenCol]
    while (r !== chosenCol) {
      this.solution.push(this.rowId[r])

      let j = this.right[r]
      while (j !== r) {
        this.cover(this.col[j])
        j = this.right[j]
      }

      const result = this.search()
      if (result) return result

      this.solution.pop()

      j = this.left[r]
      while (j !== r) {
        this.uncover(this.col[j])
        j = this.left[j]
      }

      r = this.down[r]
    }

    this.uncover(chosenCol)
    return null
  }
}
