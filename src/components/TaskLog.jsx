export default function TaskLog({ sessions, onClose }) {
  const today = new Date().toDateString()

  const todaySessions = sessions.filter(s => new Date(s.timestamp).toDateString() === today)

  const byDate = sessions.reduce((acc, s) => {
    const d = new Date(s.timestamp).toLocaleDateString('zh-CN')
    acc[d] = (acc[d] || 0) + 1
    return acc
  }, {})

  const sortedDates = Object.keys(byDate).sort((a, b) => new Date(b) - new Date(a)).slice(0, 7)

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-10">
      <div className="bg-gray-800 rounded-2xl p-6 w-80 shadow-2xl max-h-[80vh] flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">任务记录</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl leading-none">&times;</button>
        </div>

        <div className="bg-gray-700 rounded-xl p-4 mb-4 text-center">
          <div className="text-4xl font-bold text-red-400">{todaySessions.length}</div>
          <div className="text-sm text-gray-400 mt-1">今日完成番茄数</div>
        </div>

        <div className="overflow-y-auto">
          <h3 className="text-sm text-gray-400 mb-2">近 7 天记录</h3>
          {sortedDates.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-4">暂无记录</p>
          ) : (
            <div className="space-y-2">
              {sortedDates.map(date => (
                <div key={date} className="flex justify-between items-center bg-gray-700 rounded-lg px-3 py-2">
                  <span className="text-sm">{date}</span>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(byDate[date], 8) }).map((_, i) => (
                      <span key={i} className="text-red-400 text-xs">🍅</span>
                    ))}
                    {byDate[date] > 8 && <span className="text-gray-400 text-xs">+{byDate[date] - 8}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
