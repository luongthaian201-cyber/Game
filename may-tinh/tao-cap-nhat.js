// Tạo gói cập nhật nhẹ từ index.html ở gốc kho. Dùng: npm run cap-nhat -- 1.6.0
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const v = process.argv[2]; if (!/^\d+\.\d+\.\d+$/.test(v || '')) { console.error('Thiếu số phiên bản, ví dụ: npm run cap-nhat -- 1.6.0'); process.exit(1); }
const out = path.join(__dirname, 'dist', 'cap-nhat'); fs.mkdirSync(out, { recursive: true });
const src = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), html = src.replace(/<title>/, `<meta name="phien-ban-game" content="${v}">\n<title>`);
if (html === src || html.indexOf('phien-ban-game') > 3000) throw new Error('Không chèn được số phiên bản');
fs.writeFileSync(path.join(out, 'game.html'), html);
const zip = path.join(out, `Cap-nhat-game-${v}.zip`); fs.rmSync(zip, { force: true });
execFileSync('zip', ['-9', '-q', '-X', '-j', zip, path.join(out, 'game.html')]);
console.log(zip, fs.statSync(zip).size);
