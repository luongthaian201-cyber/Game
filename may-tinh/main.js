// Vỏ ứng dụng máy tính: mở game (index.html) trong cửa sổ riêng, không cần trình duyệt, không cần mạng.
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

// Khi chạy từ mã nguồn, game nằm ở thư mục cha; khi đã đóng gói, game nằm trong thư mục game/.
const GAME = app.isPackaged ? path.join(__dirname, 'game', 'index.html') : path.join(__dirname, '..', 'index.html');
const GAME_URL = pathToFileURL(GAME).href;

// Máy có 2 card đồ họa thì dùng card mạnh.
app.commandLine.appendSwitch('force_high_performance_gpu');

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 720, minWidth: 800, minHeight: 450,
    title: 'Thủ thành khe núi', backgroundColor: '#1b130d', show: false,
    icon: path.join(path.dirname(GAME), 'icon-512.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, devTools: !app.isPackaged },
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.on('closed', () => { win = null; });

  // F11: bật/tắt toàn màn hình
  win.webContents.on('before-input-event', (e, k) => {
    if (k.type === 'keyDown' && k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  // Cửa sổ game chỉ mở đúng game; link ngoài mở bằng trình duyệt.
  win.webContents.on('will-navigate', (e, url) => { if (url.split(/[?#]/)[0] !== GAME_URL) e.preventDefault(); });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.loadFile(GAME);
}

// Chỉ cho mở một cửa sổ, tránh hai cửa sổ ghi đè ván lưu của nhau.
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  Menu.setApplicationMenu(null);
  app.whenReady().then(createWindow);
  app.on('window-all-closed', () => app.quit());
}
