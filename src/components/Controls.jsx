export default function Controls({ isRunning, onStart, onPause, onReset }) {
  return (
    <div className="flex gap-4 justify-center mt-4">
      {isRunning ? (
        <button
          onClick={onPause}
          className="px-8 py-3 rounded-full bg-yellow-500 hover:bg-yellow-400 text-white font-semibold text-lg transition-colors"
        >
          暂停
        </button>
      ) : (
        <button
          onClick={onStart}
          className="px-8 py-3 rounded-full bg-red-500 hover:bg-red-400 text-white font-semibold text-lg transition-colors"
        >
          开始
        </button>
      )}
      <button
        onClick={onReset}
        className="px-6 py-3 rounded-full bg-gray-600 hover:bg-gray-500 text-white font-semibold text-lg transition-colors"
      >
        重置
      </button>
    </div>
  )
}
