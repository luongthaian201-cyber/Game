// Vỏ ứng dụng máy tính: mở game (index.html) trong cửa sổ riêng, không cần trình duyệt, không cần mạng.
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');
const update = require('./cap-nhat');

// Khi chạy từ mã nguồn, game nằm ở thư mục cha; khi đã đóng gói, game nằm trong thư mục game/.
const GAME = app.isPackaged ? path.join(__dirname, 'game', 'index.html') : path.join(__dirname, '..', 'index.html');

// Máy có 2 card đồ họa thì dùng card mạnh.
app.commandLine.appendSwitch('force_high_performance_gpu');

let win = null, gameUrl = '';

// Mở bản game mới nhất: bản cập nhật đã tải, nếu không có thì bản đi kèm bộ cài
function loadGame() {
  const u = update.installed(), file = u ? u.file : GAME;
  gameUrl = pathToFileURL(file).href;
  win.setTitle('Thủ thành khe núi ' + update.current());
  return win.loadFile(file);
}
const reloadIf = ok => { if (ok && win) loadGame(); };

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 720, minWidth: 800, minHeight: 450,
    title: 'Thủ thành khe núi', backgroundColor: '#1b130d', show: false,
    icon: path.join(path.dirname(GAME), 'icon-512.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, devTools: !app.isPackaged },
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); update.check(win).then(reloadIf); });
  win.on('closed', () => { win = null; });

  // F11: bật/tắt toàn màn hình; F9: tự chọn file cập nhật
  win.webContents.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown') return;
    if (k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if (k.key === 'F9') { update.choose(win).then(reloadIf); e.preventDefault(); }
  });
  // Cửa sổ game chỉ mở đúng game; link ngoài mở bằng trình duyệt.
  win.webContents.on('will-navigate', (e, url) => { if (url.split(/[?#]/)[0] !== gameUrl) e.preventDefault(); });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.on('page-title-updated', e => e.preventDefault()); // giữ số phiên bản trên thanh tiêu đề
  // Kiểm tra thư mục Tải xuống lúc mở game và mỗi lần quay lại cửa sổ game
  win.on('focus', () => update.check(win).then(reloadIf));
  loadGame();
}

// Chỉ cho mở một cửa sổ, tránh hai cửa sổ ghi đè ván lưu của nhau.
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  Menu.setApplicationMenu(null);
  app.whenReady().then(createWindow);
  app.on('window-all-closed', () => app.quit());
}
