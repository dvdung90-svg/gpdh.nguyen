# Gia phả dòng họ

Trang web xem gia phả, chạy miễn phí trên **GitHub Pages**. Mọi người xem cây gia phả, tìm theo tên (gõ không dấu cũng được), và gửi yêu cầu cập nhật qua **GitHub Issues**. Quản trị viên duyệt rồi sửa file dữ liệu.

## Cấu trúc

| File | Vai trò |
|---|---|
| `data/giapha.json` | **Toàn bộ dữ liệu gia phả** — quản trị chỉ cần sửa file này |
| `index.html`, `style.css`, `app.js` | Giao diện |
| `.github/ISSUE_TEMPLATE/` | Mẫu form “Cập nhật thông tin” và “Thêm thành viên” |

## Đưa lên GitHub (làm 1 lần)

1. Tạo tài khoản GitHub, tạo repo mới, ví dụ `gia-pha` (chọn **Public**).
2. Tải toàn bộ các file này lên repo (nút **Add file → Upload files**, kéo cả thư mục `.github` và `data`).
3. Mở `app.js`, sửa dòng đầu: `const GITHUB_REPO = "ten-tai-khoan/gia-pha";`
4. Vào **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main` / `(root)` → Save.
5. Sau 1–2 phút, trang có ở: `https://ten-tai-khoan.github.io/gia-pha/` — gửi link này cho cả họ.

## Người trong họ gửi yêu cầu thế nào?

Bấm vào một người → **“Gửi yêu cầu cập nhật thông tin”** hoặc **“Đề nghị thêm con”**. Trang mở form GitHub đã điền sẵn tên người đó. Người gửi cần một tài khoản GitHub (miễn phí).

> Issue là **công khai**. Nhắc mọi người không ghi số điện thoại, địa chỉ nếu không muốn ai cũng thấy.

## Quản trị viên cập nhật thế nào?

1. Vào tab **Issues** của repo xem yêu cầu.
2. Mở `data/giapha.json` → biểu tượng bút chì → sửa → **Commit changes**. Trang tự cập nhật sau ~1 phút.
3. Đóng Issue, có thể ghi “Đã cập nhật”.

Mỗi người là một mục trong `thanhVien`, ví dụ:

```json
{ "id": "p168", "ten": "Nguyễn Văn G", "gioiTinh": "nam", "doi": 8, "chaId": "p143", "me": "Trần Ngọc Mai",
  "namSinh": "2024", "conSong": true, "chi": "Chi I", "voChong": "", "ghiChu": "", "tieuSu": ["Đoạn phả ký 1", "Đoạn 2"] }
```

- `id`: mã duy nhất, không trùng (đang dùng đến p167)
- `chaId`: mã của cha; các cụ không rõ thân sinh để `null`
- `gioiTinh`: `nam` hoặc `nu` (nam vẽ ô vuông, nữ vẽ ô tròn)
- `conSong`: `true` vẽ màu vàng, `false` vẽ màu xám
- `voChong` có nội dung thì hiện chữ Hỷ
- `namMat`, `ngayGio`, `tenHieu` (tên tự/hiệu): ghi nếu có
- Các phần Lời nói đầu, Huyền sử, Phả lệ, Mộ phần nằm trong `tuLieu`
- Nhớ dấu phẩy giữa các dòng. Nếu trang báo “Không tải được dữ liệu”, thường là do thiếu/thừa dấu phẩy — kiểm tra tại jsonlint.com.

Nhiều người cùng quản trị: **Settings → Collaborators** → mời thêm.

## Xem thử trên máy

Cần chạy qua máy chủ cục bộ (mở trực tiếp file sẽ không tải được dữ liệu):

```
python -m http.server 8000
```

rồi mở http://localhost:8000
