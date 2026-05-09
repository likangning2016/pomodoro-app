export default function Settings({ settings, onSave, onClose }) {
  function handleSubmit(e) {
    e.preventDefault()
    const fd = new FormData(e.target)
    onSave({
      workMinutes: Number(fd.get('work')),
      shortBreakMinutes: Number(fd.get('shortBreak')),
      longBreakMinutes: Number(fd.get('longBreak')),
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-10">
      <div className="bg-gray-800 rounded-2xl p-6 w-80 shadow-2xl">
        <h2 className="text-xl font-bold mb-4">设置</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <SettingRow label="专注时长" name="work" defaultValue={settings.workMinutes} min={1} max={60} />
          <SettingRow label="短休息时长" name="shortBreak" defaultValue={settings.shortBreakMinutes} min={1} max={30} />
          <SettingRow label="长休息时长" name="longBreak" defaultValue={settings.longBreakMinutes} min={1} max={60} />
          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 py-2 rounded-lg bg-red-500 hover:bg-red-400 font-semibold transition-colors">
              保存
            </button>
            <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg bg-gray-600 hover:bg-gray-500 font-semibold transition-colors">
              取消
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function SettingRow({ label, name, defaultValue, min, max }) {
  return (
    <label className="block">
      <span className="text-sm text-gray-400">{label}（分钟）</span>
      <div className="flex items-center gap-3 mt-1">
        <input
          type="range"
          name={name}
          defaultValue={defaultValue}
          min={min}
          max={max}
          className="flex-1 accent-red-500"
          onInput={e => e.target.nextElementSibling.textContent = e.target.value}
        />
        <span className="w-8 text-center font-mono text-sm">{defaultValue}</span>
      </div>
    </label>
  )
}
