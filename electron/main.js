const { app, BrowserWindow, Tray, Menu, ipcMain, Notification, nativeImage } = require('electron')
const path = require('path')
const Store = require('electron-store')

const store = new Store()
let mainWindow
let tray

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

function createTrayIcon(text) {
  // 创建一个带文字的 16x16 图标
  const { nativeImage: ni } = require('electron')
  // 使用空白图标，通过 title 显示文字
  const icon = ni.createEmpty()
  return icon
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 600,
    resizable: false,
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('close', (e) => {
    // 关闭时最小化到托盘而不退出
    if (!app.isQuitting) {
      e.preventDefault()
      mainWindow.hide()
    }
  })
}

function createTray() {
  // 创建一个简单的 16x16 红色圆形图标
  const size = 16
  const canvas = Buffer.alloc(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4
      const cx = size / 2, cy = size / 2, r = size / 2 - 1
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2)
      if (dist <= r) {
        canvas[idx] = 220     // R
        canvas[idx + 1] = 50  // G
        canvas[idx + 2] = 50  // B
        canvas[idx + 3] = 255 // A
      } else {
        canvas[idx + 3] = 0
      }
    }
  }
  const icon = nativeImage.createFromBuffer(canvas, { width: size, height: size })

  tray = new Tray(icon)
  tray.setToolTip('番茄钟')

  const contextMenu = Menu.buildFromTemplate([
    { label: '显示', click: () => mainWindow.show() },
    { type: 'separator' },
    {
      label: '退出', click: () => {
        app.isQuitting = true
        app.quit()
      }
    },
  ])
  tray.setContextMenu(contextMenu)

  tray.on('click', () => {
    mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show()
  })
}

app.whenReady().then(() => {
  createWindow()
  createTray()
})

app.on('window-all-closed', (e) => {
  e.preventDefault()
})

app.on('activate', () => {
  mainWindow.show()
})

// IPC handlers
ipcMain.handle('get-sessions', () => {
  return store.get('sessions', [])
})

ipcMain.handle('save-session', (_, session) => {
  const sessions = store.get('sessions', [])
  sessions.push(session)
  // 只保留最近 90 天
  const cutoff = Date.now() - 90 * 24 * 60 * 60 * 1000
  const filtered = sessions.filter(s => s.timestamp > cutoff)
  store.set('sessions', filtered)
  return filtered
})

ipcMain.handle('get-settings', () => {
  return store.get('settings', {
    workMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
  })
})

ipcMain.handle('save-settings', (_, settings) => {
  store.set('settings', settings)
  return settings
})

ipcMain.on('update-tray', (_, label) => {
  if (tray) {
    tray.setTitle(label)
    tray.setToolTip(`番茄钟 ${label}`)
  }
})

ipcMain.on('notify', (_, { title, body }) => {
  if (Notification.isSupported()) {
    new Notification({ title, body }).show()
  }
})
