import { useState, useRef, useCallback } from 'react'
import { cloneGrid } from '../utils/gridHelpers.js'
import { isValidGrid } from '../utils/validation.js'

const algorithmModules = {
  backtracking: () => import('../algorithms/backtracking.js'),
  dlx: () => import('../algorithms/dlx.js'),
}

export function useSolver() {
  const [status, setStatus] = useState('idle') // idle | solving | solved | error
  const [solveTime, setSolveTime] = useState(null)
  const [error, setError] = useState(null)
  const workerRef = useRef(null)

  const cancel = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate()
      workerRef.current = null
    }
    setStatus('idle')
  }, [])

  const solve = useCallback(async (grid, algorithm) => {
    setStatus('solving')
    setError(null)
    setSolveTime(null)

    if (!isValidGrid(grid)) {
      setStatus('error')
      setError('Invalid puzzle: conflicting numbers detected')
      return null
    }

    const gridCopy = cloneGrid(grid)

    try {
      const start = performance.now()
      let result

      if (algorithm === 'bruteforce') {
        result = await new Promise((resolve, reject) => {
          const worker = new Worker(
            new URL('../algorithms/bruteforce.worker.js', import.meta.url),
            { type: 'module' }
          )
          workerRef.current = worker

          worker.onmessage = (e) => {
            worker.terminate()
            workerRef.current = null
            resolve(e.data.result)
          }
          worker.onerror = (e) => {
            worker.terminate()
            workerRef.current = null
            reject(new Error(e.message))
          }

          worker.postMessage({ grid: gridCopy })
        })
      } else {
        const mod = await algorithmModules[algorithm]()
        result = mod.solve(gridCopy)
      }

      const elapsed = performance.now() - start
      setSolveTime(elapsed)

      if (result) {
        setStatus('solved')
      } else {
        setStatus('error')
        setError('No solution exists for this puzzle')
      }

      return result
    } catch (err) {
      setStatus('error')
      setError(err.message)
      return null
    }
  }, [])

  return { solve, status, solveTime, error, cancel }
}
