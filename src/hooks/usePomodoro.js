import { useState, useEffect, useRef, useCallback } from 'react'

const MODES = {
  work: 'work',
  shortBreak: 'shortBreak',
  longBreak: 'longBreak',
}

const MODE_LABELS = {
  work: '专注',
  shortBreak: '短休息',
  longBreak: '长休息',
}

function playBeep(type = 'end') {
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  const notes = type === 'end' ? [523, 659, 784] : [784, 659]
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = freq
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.2)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.2 + 0.3)
    osc.start(ctx.currentTime + i * 0.2)
    osc.stop(ctx.currentTime + i * 0.2 + 0.3)
  })
}

export default function usePomodoro(settings) {
  const { workMinutes, shortBreakMinutes, longBreakMinutes } = settings

  const durationOf = useCallback((mode) => ({
    work: workMinutes * 60,
    shortBreak: shortBreakMinutes * 60,
    longBreak: longBreakMinutes * 60,
  }[mode]), [workMinutes, shortBreakMinutes, longBreakMinutes])

  const [mode, setMode] = useState(MODES.work)
  const [timeLeft, setTimeLeft] = useState(workMinutes * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [sessionCount, setSessionCount] = useState(0)
  const intervalRef = useRef(null)
  const api = window.electronAPI

  // 当设置变化且未运行时，重置当前模式计时
  useEffect(() => {
    if (!isRunning) {
      setTimeLeft(durationOf(mode))
    }
  }, [workMinutes, shortBreakMinutes, longBreakMinutes])

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current)
            handleComplete()
            return 0
          }
          const next = prev - 1
          const m = String(Math.floor(next / 60)).padStart(2, '0')
          const s = String(next % 60).padStart(2, '0')
          api?.updateTray(`${m}:${s}`)
          return next
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [isRunning, mode])

  function handleComplete() {
    setIsRunning(false)
    playBeep('end')

    if (mode === MODES.work) {
      const newCount = sessionCount + 1
      setSessionCount(newCount)
      api?.saveSession({ timestamp: Date.now(), mode: 'work' })
      const nextMode = newCount % 4 === 0 ? MODES.longBreak : MODES.shortBreak
      api?.notify('专注完成！', `休息一下吧，${nextMode === MODES.longBreak ? '长' : '短'}休息时间开始`)
      api?.updateTray('')
      switchMode(nextMode)
    } else {
      api?.notify('休息结束', '准备好继续专注了吗？')
      api?.updateTray('')
      switchMode(MODES.work)
    }
  }

  function switchMode(newMode) {
    setMode(newMode)
    setTimeLeft(durationOf(newMode))
  }

  function start() { setIsRunning(true) }
  function pause() { setIsRunning(false) }
  function reset() {
    setIsRunning(false)
    setTimeLeft(durationOf(mode))
    api?.updateTray('')
  }
  function selectMode(m) {
    setIsRunning(false)
    setMode(m)
    setTimeLeft(durationOf(m))
    api?.updateTray('')
  }

  const total = durationOf(mode)
  const progress = (total - timeLeft) / total

  return { mode, timeLeft, isRunning, sessionCount, progress, start, pause, reset, selectMode, MODES, MODE_LABELS }
}
