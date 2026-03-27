export function preprocessImage(imageElement) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  canvas.width = imageElement.naturalWidth || imageElement.width
  canvas.height = imageElement.naturalHeight || imageElement.height

  ctx.drawImage(imageElement, 0, 0)

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = imageData.data

  // Convert to grayscale
  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
    data[i] = data[i + 1] = data[i + 2] = gray
  }

  // Adaptive threshold using block mean
  const blockSize = Math.max(15, Math.floor(Math.min(canvas.width, canvas.height) / 30) | 1)
  const threshold = 10

  const grayCopy = new Uint8Array(canvas.width * canvas.height)
  for (let i = 0; i < grayCopy.length; i++) {
    grayCopy[i] = data[i * 4]
  }

  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const half = Math.floor(blockSize / 2)
      let sum = 0
      let count = 0

      for (let dy = -half; dy <= half; dy++) {
        for (let dx = -half; dx <= half; dx++) {
          const ny = y + dy
          const nx = x + dx
          if (ny >= 0 && ny < canvas.height && nx >= 0 && nx < canvas.width) {
            sum += grayCopy[ny * canvas.width + nx]
            count++
          }
        }
      }

      const mean = sum / count
      const idx = (y * canvas.width + x) * 4
      const val = grayCopy[y * canvas.width + x] < mean - threshold ? 0 : 255
      data[idx] = data[idx + 1] = data[idx + 2] = val
    }
  }

  ctx.putImageData(imageData, 0, 0)
  return canvas
}
