# Học hợp nhất báo cáo tài chính

Website tự học lập báo cáo tài chính hợp nhất theo chế độ kế toán Việt Nam: Thông tư 202/2014/TT-BTC (BCTC hợp nhất), Thông tư 99/2025/TT-BTC (chế độ kế toán doanh nghiệp, hệ thống tài khoản) và các chuẩn mực VAS liên quan.

Toàn bộ số liệu là **số giả lập** cho một tập đoàn mẫu (công ty mẹ Đại An, 11 công ty con, 6 công ty liên kết), không phải số liệu của doanh nghiệp thật.

## Nội dung

| Trang | Nội dung |
|---|---|
| `index.html` | Trang chủ, vào học hoặc xem slide |
| `hoc-hop-nhat.html` | 42 bài: phần cơ bản trên bộ số của tập đoàn mẫu (bảng hợp nhất, bút toán E00–E21) và các bài tình huống riêng, bài theo ví dụ Phụ lục 3 TT202. Mỗi bài có lý thuyết, bút toán kèm lời dẫn dắt và căn cứ điều khoản, bảng ảnh hưởng tới báo cáo, câu tính số và trắc nghiệm |
| `slide.html` | Slide tổng quan và slide từng bài; bản PowerPoint ở thư mục `slide/` |

Tài liệu đi kèm:

- `wp/`: bộ hồ sơ làm việc (WP) mẫu năm 2025, `wp/2024/` cho năm 2024. Bài học dẫn tới từng sheet WP, xem được ngay trên web.
- `Luyen-tap-co-ban_V5.xlsx`, `Luyen-tap-hop-nhat_V12.xlsx`: file Excel luyện tập làm tay, có sheet đáp án.

Trang có cổng đăng nhập. Cổng này chỉ che nội dung trên trình duyệt; mã nguồn vẫn công khai trên GitHub.

## Cấu trúc mã nguồn

Sửa nội dung trong `src/`, không sửa trực tiếp các file HTML ở thư mục gốc (chúng được sinh ra khi build).

| File | Nội dung |
|---|---|
| `src/du-lieu.json` | Bộ số của tập đoàn mẫu: số dư từng đơn vị, bút toán hợp nhất, báo cáo hợp nhất 2024, 2025 |
| `src/bai-hoc.js` | Nội dung các bài, trắc nghiệm, bảng luyện tập |
| `src/ly-thuyet.js` | Khung lý thuyết từng bài |
| `src/dan-dat.json`, `src/dan-dat-bai.json` | Lời dẫn dắt cho từng bút toán |
| `src/anh-huong.json` | Bảng ảnh hưởng tới báo cáo hợp nhất |
| `src/slide.json` | Slide tổng quan |
| `src/index.html`, `src/trang.html`, `src/slide.html` | Khung các trang |

## Quy trình

```powershell
python -I build.py                  # ghép src/ thành index.html, hoc-hop-nhat.html, slide.html
python -X utf8 -I kiem-tra.py       # phải ra "Dat"
.\phat-hanh.ps1 -NoiDung "Mô tả thay đổi" -Tag vNN   # build, kiểm tra, commit, push, merge sang main
```

- `tao-slide.ps1`: sinh lại file PowerPoint trong `slide/` (cần PowerPoint; `phat-hanh.ps1` tự gọi).
- `tao-wp-xem.py`: chạy lại khi đổi file WP, để cập nhật bản xem WP trên web.
- Mỗi phiên bản ghi một dòng trong [CHANGELOG.md](./CHANGELOG.md) và có git tag tương ứng.

Website là trang tĩnh, đăng trên GitHub Pages từ nhánh `main`.

## Giấy phép

MIT, xem [LICENSE](./LICENSE).

## Lịch sử phiên bản

| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| V1 | 2026-09-08 | README của công cụ phân tích BCTC (Financial Statement Analyzer) |
| V2 | 2026-12-04 | Viết lại theo website học hợp nhất BCTC sau khi bỏ công cụ phân tích (v86) |
| V3 | 2026-12-04 | File luyện tập hợp nhất đổi sang V11 (v88) |
