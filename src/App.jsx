import { useState, useEffect } from 'react'
import usePomodoro from './hooks/usePomodoro'
import Timer from './components/Timer'
import Controls from './components/Controls'
import Settings from './components/Settings'
import TaskLog from './components/TaskLog'

const DEFAULT_SETTINGS = { workMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15 }

const MODE_BG = {
  work: 'from-red-900/30 to-gray-900',
  shortBreak: 'from-green-900/30 to-gray-900',
  longBreak: 'from-blue-900/30 to-gray-900',
}

export default function App() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [sessions, setSessions] = useState([])
  const [showSettings, setShowSettings] = useState(false)
  const [showLog, setShowLog] = useState(false)

  const api = window.electronAPI

  useEffect(() => {
    if (!api) return
    api.getSettings().then(s => s && setSettings(s))
    api.getSessions().then(s => setSessions(s || []))
  }, [])

  const pomodoro = usePomodoro(settings)
  const { mode, timeLeft, isRunning, sessionCount, progress, start, pause, reset, selectMode, MODES, MODE_LABELS } = pomodoro

  async function handleSaveSettings(newSettings) {
    setSettings(newSettings)
    api?.saveSettings(newSettings)
  }

  // 监听新 session 保存后同步列表
  const origSaveSession = api?.saveSession
  function handleSessionSaved(updated) {
    if (updated) setSessions(updated)
  }

  return (
    <div className={`min-h-screen bg-gradient-to-b ${MODE_BG[mode]} flex flex-col`}>
      {/* 标题栏拖拽区 */}
      <div className="h-8 w-full" style={{ WebkitAppRegion: 'drag' }} />

      <div className="flex-1 flex flex-col items-center px-6 pb-6">
        {/* 模式切换 */}
        <div className="flex gap-2 mb-6">
          {Object.keys(MODES).map(m => (
            <button
              key={m}
              onClick={() => selectMode(m)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                mode === m ? 'bg-white/20 text-white' : 'text-white/50 hover:text-white/80'
              }`}
            >
              {MODE_LABELS[m]}
            </button>
          ))}
        </div>

        {/* 计时器 */}
        <Timer timeLeft={timeLeft} progress={progress} mode={mode} />

        {/* 今日番茄数 */}
        <div className="text-white/60 text-sm mt-2">
          今日已完成 <span className="text-white font-semibold">{sessionCount}</span> 个番茄
        </div>

        {/* 控制按钮 */}
        <Controls isRunning={isRunning} onStart={start} onPause={pause} onReset={reset} />

        {/* 底部操作 */}
        <div className="flex gap-6 mt-auto pt-8 text-white/50">
          <button
            onClick={() => setShowLog(true)}
            className="flex flex-col items-center gap-1 hover:text-white/80 transition-colors text-xs"
          >
            <span className="text-2xl">📊</span>记录
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="flex flex-col items-center gap-1 hover:text-white/80 transition-colors text-xs"
          >
            <span className="text-2xl">⚙️</span>设置
          </button>
        </div>
      </div>

      {showSettings && (
        <Settings
          settings={settings}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showLog && (
        <TaskLog
          sessions={sessions}
          onClose={() => setShowLog(false)}
        />
      )}
    </div>
  )
}
