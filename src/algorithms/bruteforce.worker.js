import { solve } from './bruteforce.js'

self.onmessage = (e) => {
  const result = solve(e.data.grid)
  self.postMessage({ result })
}
