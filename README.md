# Thủ thành khe núi

Game thủ thành 3D chạy trên trình duyệt (máy tính và điện thoại). Quái tự tìm đường ngắn nhất tới căn cứ, người chơi xây tường để ép đường và đặt tháp trên tường.

- Chơi: https://luongthaian201-cyber.github.io/Game/
- iPhone: mở link bằng Safari › Chia sẻ › Thêm vào MH chính. Sau lần mở đầu, chơi được khi không có mạng.

Thư viện 3D: Three.js 0.170.0 (giấy phép MIT), nhúng sẵn trong `index.html`.

## Bản cài cho Windows

Mã nằm trong `may-tinh/`: vỏ Electron mở chính file `index.html` ở thư mục gốc. Cần Node.js, `makensis` (NSIS 3), rồi chạy:

```
cd may-tinh
npm install
npm run build
```

File cài ra ở `may-tinh/dist/`. Sửa game xong thì tăng `version` trong `may-tinh/package.json` và đóng gói lại.

### Cập nhật nhẹ

Chỉ đổi nội dung game thì không cần đóng gói lại cả bộ cài:

```
cd may-tinh
npm run cap-nhat -- 1.10.0
```

Gửi `dist/cap-nhat/Cap-nhat-game-1.10.0.zip` (khoảng 250 KB) cho người chơi. Họ tải về thư mục Tải xuống (không giải nén) rồi mở game, game sẽ hỏi và tự cập nhật. File ở thư mục khác thì bấm F9 để chọn. Số phiên bản phải lớn hơn bản đang dùng.

`npm run goi-va` tạo gói vá nhỏ thay `app.asar`, dùng khi sửa `main.js` hoặc `cap-nhat.js`. Đổi phiên bản Electron thì phải `npm run build` lại bộ cài đầy đủ.
