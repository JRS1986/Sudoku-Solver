import { examples } from '../utils/examples.js'

export default function ExamplePicker({ onSelect, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Load Example Puzzle</h3>
        <div className="flex flex-col gap-2">
          {examples.map((ex, i) => (
            <button
              key={i}
              onClick={() => { onSelect(ex.grid); onClose() }}
              className="px-4 py-3 text-left rounded-lg border border-gray-200
                hover:bg-indigo-50 hover:border-indigo-300 transition-colors cursor-pointer"
            >
              <span className="font-medium text-gray-800">{ex.name}</span>
              <span className="text-gray-500 text-sm ml-2">
                ({ex.grid.flat().filter((c) => c !== 0).length} clues)
              </span>
            </button>
          ))}
        </div>
        <button
          onClick={onClose}
          className="mt-4 w-full px-4 py-2 text-gray-600 border border-gray-200 rounded-lg
            hover:bg-gray-50 transition-colors cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
