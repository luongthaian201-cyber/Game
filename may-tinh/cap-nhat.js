// Cập nhật nhẹ: chỉ thay nội dung game (1 file HTML), không đụng tới khung ứng dụng.
// Người chơi tải "Cap-nhat-game-X.Y.Z.zip" về thư mục Tải xuống rồi mở game; game tự thấy và hỏi trước khi cập nhật.
const { app, dialog } = require('electron');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const NAME = /^cap-nhat-game-(\d+)\.(\d+)\.(\d+)(?: ?\(\d+\))?\.zip$/i;
const MAX = 50 * 1024 * 1024;
const dir = () => path.join(app.getPath('userData'), 'cap-nhat');
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };

// Bản cập nhật đã áp dụng, hoặc null nếu chưa có hay đã cũ hơn bản cài
function installed() {
  try {
    const { version } = JSON.parse(fs.readFileSync(path.join(dir(), 'ban.json'), 'utf8'));
    const file = path.join(dir(), `game-${version}.html`);
    if (/^\d+\.\d+\.\d+$/.test(version) && newer(version, app.getVersion()) && fs.existsSync(file)) return { version, file };
  } catch (e) { /* chưa cập nhật lần nào */ }
  return null;
}
const current = () => (installed() || { version: app.getVersion() }).version;

// Đọc file game.html trong zip (chỉ cần đúng dạng zip do tao-cap-nhat.js tạo ra)
function readZip(file) {
  if (fs.statSync(file).size > MAX) throw new Error('File quá lớn');
  const b = fs.readFileSync(file);
  let end = b.length - 22; while (end >= 0 && b.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('File zip bị hỏng hoặc tải chưa xong');
  let p = b.readUInt32LE(end + 16);
  for (let n = b.readUInt16LE(end + 10); n > 0; n--) {
    const method = b.readUInt16LE(p + 10), crc = b.readUInt32LE(p + 16), size = b.readUInt32LE(p + 20), nl = b.readUInt16LE(p + 28), at = b.readUInt32LE(p + 42);
    if (b.toString('utf8', p + 46, p + 46 + nl) === 'game.html') {
      const s = at + 30 + b.readUInt16LE(at + 26) + b.readUInt16LE(at + 28), raw = b.subarray(s, s + size);
      const data = method === 8 ? zlib.inflateRawSync(raw, { maxOutputLength: MAX }) : raw;
      if (zlib.crc32(data) !== crc) throw new Error('File zip bị hỏng hoặc tải chưa xong');
      return data;
    }
    p += 46 + nl + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
  }
  throw new Error('Đây không phải file cập nhật của game');
}

function apply(file) {
  const data = readZip(file);
  const m = data.toString('utf8', 0, 4000).match(/<meta name="phien-ban-game" content="(\d+\.\d+\.\d+)">/);
  if (!m) throw new Error('Đây không phải file cập nhật của game');
  if (!newer(m[1], current())) throw new Error(`Máy đang dùng bản ${current()}, file này là bản ${m[1]}`);
  fs.mkdirSync(dir(), { recursive: true });
  fs.writeFileSync(path.join(dir(), `game-${m[1]}.html`), data);
  // ghi số phiên bản sau cùng: nếu tắt máy giữa chừng thì game vẫn chạy bản cũ
  fs.writeFileSync(path.join(dir(), 'ban.json.tmp'), JSON.stringify({ version: m[1] }));
  fs.renameSync(path.join(dir(), 'ban.json.tmp'), path.join(dir(), 'ban.json'));
  for (const f of fs.readdirSync(dir())) if (/^game-.*\.html$/.test(f) && f !== `game-${m[1]}.html`) try { fs.unlinkSync(path.join(dir(), f)); } catch (e) { /* để lại cũng không sao */ }
  return m[1];
}

// Bản cập nhật mới nhất trong thư mục Tải xuống, nếu mới hơn bản đang dùng
function findInDownloads() {
  let best = null;
  try {
    const d = app.getPath('downloads');
    for (const f of fs.readdirSync(d)) { const m = f.match(NAME); if (!m) continue; const v = `${+m[1]}.${+m[2]}.${+m[3]}`; if (newer(v, best ? best.version : current())) best = { version: v, file: path.join(d, f) }; }
  } catch (e) { /* không đọc được thư mục thì bỏ qua */ }
  return best;
}

const asked = new Set(); let busy = false;
// Trả về true nếu vừa cập nhật xong (cần tải lại game)
async function check(win) {
  if (busy) return false;
  const u = findInDownloads(); if (!u || asked.has(u.version)) return false;
  busy = true;
  try {
    asked.add(u.version);
    const r = await dialog.showMessageBox(win, { type: 'question', title: 'Cập nhật game', message: `Có bản cập nhật ${u.version}. Cập nhật ngay?`, detail: `Đang dùng bản ${current()}. Ván đang lưu và cài đặt vẫn giữ nguyên.`, buttons: ['Cập nhật', 'Để sau'], defaultId: 0, cancelId: 1, noLink: true });
    return r.response === 0 && await tryApply(win, u.file);
  } finally { busy = false; }
}
// F9: tự chọn file, dùng khi file không nằm trong thư mục Tải xuống
async function choose(win) {
  if (busy) return false; busy = true;
  try {
    const r = await dialog.showOpenDialog(win, { title: 'Chọn file cập nhật game', defaultPath: app.getPath('downloads'), filters: [{ name: 'File cập nhật', extensions: ['zip'] }], properties: ['openFile'] });
    return !r.canceled && await tryApply(win, r.filePaths[0]);
  } finally { busy = false; }
}
async function tryApply(win, file) {
  try { apply(file); return true; } catch (e) {
    await dialog.showMessageBox(win, { type: 'error', title: 'Cập nhật game', message: 'Chưa cập nhật được', detail: String(e.message || e), buttons: ['Đóng'] });
    return false;
  }
}

module.exports = { installed, current, check, choose };
