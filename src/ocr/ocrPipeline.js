import { createWorker } from 'tesseract.js'
import { preprocessImage } from './imagePreprocess.js'

export async function recognizeGrid(file, onProgress) {
  // Load image
  const img = await loadImage(file)

  // Preprocess
  if (onProgress) onProgress({ status: 'preprocessing', progress: 0.1 })
  const canvas = preprocessImage(img)

  // Create Tesseract worker
  if (onProgress) onProgress({ status: 'loading OCR engine', progress: 0.2 })
  const worker = await createWorker('eng', 1, {
    logger: (m) => {
      if (onProgress && m.progress) {
        onProgress({
          status: m.status,
          progress: 0.2 + m.progress * 0.6,
        })
      }
    },
  })

  await worker.setParameters({
    tessedit_char_whitelist: '123456789',
    tessedit_pageseg_mode: '6', // Assume a single uniform block of text
  })

  if (onProgress) onProgress({ status: 'recognizing digits', progress: 0.8 })

  const { data } = await worker.recognize(canvas)
  await worker.terminate()

  // Map recognized characters to grid
  const grid = Array.from({ length: 9 }, () => Array(9).fill(0))

  if (data.symbols && data.symbols.length > 0) {
    const imgW = canvas.width
    const imgH = canvas.height

    for (const symbol of data.symbols) {
      const num = parseInt(symbol.text, 10)
      if (num >= 1 && num <= 9 && symbol.bbox) {
        const centerX = (symbol.bbox.x0 + symbol.bbox.x1) / 2
        const centerY = (symbol.bbox.y0 + symbol.bbox.y1) / 2
        const col = Math.min(8, Math.floor((centerX / imgW) * 9))
        const row = Math.min(8, Math.floor((centerY / imgH) * 9))
        grid[row][col] = num
      }
    }
  }

  if (onProgress) onProgress({ status: 'done', progress: 1 })
  return grid
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = URL.createObjectURL(file)
  })
}
