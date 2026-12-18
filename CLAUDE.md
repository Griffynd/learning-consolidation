# Website học hợp nhất BCTC

Web tĩnh trên GitHub Pages, repo công khai. Trả lời tiếng Việt, user xưng "mày/tao".

## Cấu trúc

| Đường dẫn | Là gì |
|---|---|
| `src/trang.html` | Khung trang bài học, có chỗ `{{CSS}}` và `{{JS}}` |
| `src/giao-dien.css` | Toàn bộ CSS |
| `src/bai-hoc.js` | Nội dung bài và code (không gồm bộ số) |
| `src/nguon.js`, `src/nguon-nang-cao.js` | Nội dung nút "Nguồn số liệu". Thêm hoặc đổi số, tiêu đề thẻ trong bài thì sửa theo ở đây (khoá là phần đầu tiêu đề thẻ) |
| `src/du-lieu.json` | Bộ số giả. Sinh bởi script **ở máy, không có trên repo**: `D:\Antigravity\Tai lieu hoc hop nhat\Data hoc hop nhat\gen_data_hop_nhat_Vx.py` |
| `D:\Antigravity\Tai lieu hoc hop nhat\` (ngoài repo) | Data sinh số, `Template WPs\`, `learning consolidation\`, `_plans\` (kế hoạch + tóm tắt session của web). Chuyển từ `D:\Claude\PVN - TT99` ngày 2026-12-07: đường dẫn cũ trong `_plans` hiểu là thư mục này |
| `D:\Claude\PVN - TT99\Thong tu ke toan\` (ngoài repo) | Văn bản gốc TT200 (pdf), TT202 (doc), TT99 + phụ lục (pdf, doc), TT43 (pdf), 26 chuẩn mực VAS (pdf, có lớp chữ). TT99 pdf chỉ 6 trang đầu có chữ, còn lại ảnh scan. Cần trích, đối chiếu điều khoản thì tự mở ở đây, không hỏi user |
| `src/index.html` | Trang đầu |
| `hoc-hop-nhat.html`, `index.html` | **File sinh ra**, không sửa tay. Chạy `python build.py` |
| `*_Vx.html` cũ | Bản cũ, giữ để link cũ không gãy, không sửa |

## Quy trình

1. Sửa trong `src/`. Không tạo file `_Vx` mới: phiên bản là git tag + `CHANGELOG.md` (user đồng ý ngày 2026-11-11).
2. `python build.py`, rồi `python kiem-tra.py` phải in "Dat".
3. Thử trên localhost: preview `bctc-portfolio`, cổng 8123.
4. Ghi một dòng vào `CHANGELOG.md`.
5. User phát hành: `.\phat-hanh.ps1 -NoiDung "..." -Tag vNN`. Claude không tự commit, không push.

## Bắt buộc

- Không để lọt tên đơn vị thật, mã PV, hệ số nhân, script sinh số, file Excel của user. `kiem-tra.py` quét theo danh sách ở `D:\Antigravity\Tai lieu hoc hop nhat\Data hoc hop nhat\tu-cam.txt` (ở máy).
- Kế hoạch dài (5+ bước): `task_plan.md` + `findings.md` trong `D:\Antigravity\Tai lieu hoc hop nhat\_plans\YYMMDD <tên việc>\`, không đặt trong repo. Tóm tắt session: `YYMMDD Tom tat session Vx - <chủ đề> (CTY|NHA).md` cùng thư mục.
- Máy này là CTY: tên session bắt đầu bằng `[CTY]`.
- Supabase: `SB_URL`, `SB_KEY` nằm ở `src/dang-nhap.js` (cổng đăng nhập dùng chung cho cả hai trang, từ v40). Chỉ được đặt anon / publishable key, không bao giờ đặt `service_role` / secret key.
- Không xoá gì khi chưa hỏi. File tạm để ở scratchpad.
- Máy nằm trong mạng công ty: không tự truy cập website ngoài mà user không nêu tên. Không vào được github.io, không có `gh`.
- Shell của user là Windows PowerShell 5.1: không dùng `&&`, mỗi lệnh một khối code.
