// Nguon so cho cac the dung tinh huong rieng (bai nang cao va phan "Vi du rieng" cua bai co ban)
// Tao boi: Ngo Ba Hung - Ngay: 2026-12-14 (v118). Moi dong: [loai, so lieu, nguon hoac cach tinh, ham tra ve nut WP]
// Loai: g = gia dinh, b = bo so mau, t = tinh ra, q = quy dinh. Khoa la phan dau tieu de the, hoac '#id' cua cau tu dien
const W_TL = () => nWp('23700.T02', { nam: 2026 });
const CT70 = ['b', 'Đại An giữ 70% Cát Tường, cổ đông ngoài 30%', 'Tỷ lệ của tập đoàn mẫu.', W_TL];
const BT100 = ['b', 'Đại An giữ 100% Bảo Tín', 'Tỷ lệ của tập đoàn mẫu.', W_TL];
const THUE = ['g', 'Thuế suất 20%', 'Bài đặt chung cho mọi đơn vị.'];
const N_TH = {
  'Tập đoàn mẫu': { 'Cách phân loại': [['g', 'Đại An 15% Hải Đăng, Cát Tường 40% Hải Đăng', 'Hải Đăng là công ty ví dụ, không có trong bộ số mẫu.'], ['b', 'Đại An sở hữu 70% Cát Tường', 'Tỷ lệ trên sơ đồ tập đoàn.'], ['t', '43%, 55%, 57%', '15% + 70% × 40% = 43%; 15% + 40% = 55%; 100% − 43% = 57%.'], ['q', 'Ngưỡng 50% và 20%', 'TT202 Điều 9; VAS 07.']] },
  'Đầu tư và LTTM': { 'Khi không còn hoạt động liên tục': [['g', 'LTTM gốc 1.000, đã phân bổ 600', 'Ví dụ công ty con A sắp giải thể.'], ['g', 'Phân bổ 10 năm, đầu năm 7 còn 400, tổn thất năm 7 là 250', 'Ví dụ tổn thất một phần.'], ['g', 'Các mức tổn thất 0, 60, 250, 400', 'Đặt thêm để so sánh trong bảng.'], ['t', '400', 'LTTM gốc 1.000 − 600.'], ['t', '100 mỗi năm', '1.000 / 10.'], ['t', 'Còn 150, 300 hoặc 0', '400 − 250; 400 − 100; 400 − 400.'], ['q', 'Tối đa 10 năm, chọn số lớn hơn', 'TT202 Điều 10, 20; VAS 11 đoạn 53, 54.']] },
  'Công nợ và vay nội bộ': { 'Ngắn hạn, dài hạn': [['g', 'Vay nội bộ 1.000, trong đó 200 đến hạn năm sau', 'Không phải khoản vay 7.500 của bộ số mẫu.'], ['t', 'Dài hạn 800', '1.000 − 200.'], ['t', 'Hợp nhất 0', 'Số bên vay − số bên cho vay.'], ['q', 'Mốc 12 tháng', 'TT99 Điều 20 khoản 4 điểm d.']] },
  'Cổ tức nội bộ': { 'Cổ tức bằng cổ phiếu': [['g', 'Cổ tức cổ phiếu 200', 'Số cổ phiếu mẹ nhận × mệnh giá, cho sẵn là 200.'], ['t', 'Nợ 515, Có 221: 200', 'Đảo đúng số mẹ đã ghi.']] },
  'Cổ đông không kiểm soát': { 'Khi lỗ vượt phần của NCI': [['g', 'Công ty con lỗ 1.000; cổ đông ngoài 30%; NCI đầu năm 200', 'Ví dụ để so hai văn bản.'], ['t', 'NCI chịu 300, mẹ chịu 700', '1.000 × 30%; 1.000 × 70%.'], ['t', 'Phần vượt 100; NCI còn −100', '300 − 200; 200 − 300.'], ['t', 'Theo VAS 25: NCI chịu 200, mẹ chịu 800, NCI còn 0', 'NCI dừng ở số đang có; mẹ chịu 700 + 100.'], ['q', 'Hai cách chia', 'VAS 25 đoạn 24; TT202 Điều 21.']] },
  'Công ty liên kết': { 'Theo VAS 07': [['q', 'Ngưỡng 20%, 12 tháng', 'VAS 07; TT202 Điều 62, 66.'], ['g', 'Đại An nắm 20% công ty K; giá vốn 600, giá bán 1.000; còn tồn 30%', 'K là công ty ví dụ, không có trong bộ số mẫu.'], THUE, ['t', 'Lãi 400; phần tồn 120; phần của Đại An 24', '1.000 − 600; 400 × 30%; 120 × 20%.'], ['t', 'Nợ 511: 60, Có 632: 36', '1.000 × 30% × 20%; 600 × 30% × 20%.'], ['t', 'Thuế 4,8', '24 × 20%.'], ['t', '80%', '100% − 20%, phần của các chủ sở hữu khác.'], ['q', 'Cách ghi bán xuôi, bán ngược', 'TT202 Điều 67; Phụ lục 3 ví dụ 22b, 22c.']] },
  'Phạm vi và tỷ lệ': {
    'Phạm vi hợp nhất': [['g', 'Đại An giữ 25% Liên Minh, Cát Tường giữ 30% Liên Minh', 'Liên Minh là công ty ví dụ, không có trong bộ số mẫu.'], CT70, ['t', 'Biểu quyết 55%', '25% + 30%.'], ['t', 'Lợi ích 46%', '25% + 70% × 30% = 25% + 21%.'], ['t', 'NCI 54%', '100% − 46%.']],
    'Tỷ lệ biểu quyết là bước đầu': [['g', '45%, 58%, 70%, 80%, 29%', 'Tỷ lệ đặt ra cho từng tình huống.'], ['q', 'Kết luận', 'TT202 Điều 8, 9, 10; dòng phá sản: TT99 Phụ lục II, tài khoản 221.']],
    'Ai phải lập': [['q', 'Hạn 90 ngày, 45 ngày, 3 tháng', 'TT202 Điều 5, 6, 10; TT43/2026 sửa.']],
    'Cổ phiếu quỹ và vốn chưa góp đủ': [['g', '1.000 cổ phiếu, cổ phiếu quỹ 100, Đại An nắm 450', 'Công ty ví dụ, không đặt tên.'], ['t', 'Đang lưu hành 900', '1.000 − 100.'], ['t', 'Tỷ lệ 50%', '450 / 900.'], ['t', '45% (cách sai)', '450 / 1.000.']],
    'Bút toán phân loại lại': [['g', 'Cát Tường góp 90 vào Liên Minh, ghi 228', 'Số vốn góp đặt cho ví dụ.'], CT70, ['t', 'Nợ 221: 63', '70% × 90.'], ['t', 'Nợ 429: 27', '30% × 90.'], ['t', 'Có 228: 90', 'Đúng giá trị đang ghi.'], ['q', 'Chia theo phần của mẹ và cổ đông ngoài', 'TT202 Điều 42 khoản 2, Điều 45 khoản 3.']],
    '#a-vote': [['g', 'Đại An nắm 450, cổ phiếu quỹ 100, tổng 1.000', 'Lấy từ bảng ở phần Cổ phiếu quỹ và vốn chưa góp đủ.'], ['t', 'Đáp án', 'Bấm Kiểm tra để xem từng bước.']] },
  'Tính tỷ lệ và phân loại lại': {
    'Tính tỷ lệ': [['b', 'Đại An giữ 100% Bảo Tín, 70% Cát Tường; Bảo Tín giữ 60% Đông Hải', 'Tỷ lệ của tập đoàn mẫu.', W_TL], ['t', 'Lợi ích tại Đông Hải 60%', '100% × 60%.']],
    'Bước 1': () => nPll(), 'Bước 2': () => nPll(), 'Bước 3': () => nPll(),
    '#a-pll-bq': [['g', 'Đại An 15%, Cát Tường 40% Hải Đăng', 'Công ty ví dụ.'], ['t', 'Đáp án', 'Bấm Kiểm tra để xem từng bước.']],
    '#a-pll-li': [['g', 'Đại An 15%, Cát Tường 40% Hải Đăng', 'Công ty ví dụ ở câu trên.'], CT70, ['t', 'Đáp án', 'Bấm Kiểm tra để xem từng bước.']] },
  'Bảng tách chênh lệch đầu tư': {
    'Tách chênh lệch': [['g', 'Lần 1 mua 60% giá 3.100; lần 2 mua 10% giá 500', 'Giao dịch mua Kiến An, công ty ví dụ.'], ['g', 'Vốn góp 4.000, thặng dư 500', 'Vốn chủ Kiến An tại cả hai lần mua.'], ['t', 'Tài sản thuần 4.500; tổng giá 3.600; tỷ lệ 70%', '4.000 + 500; 3.100 + 500; 60% + 10%.'], ['t', 'Phần vốn góp 2.800, phần thặng dư 350', '70% × 4.000; 70% × 500.'], ['t', 'LTTM 400', '3.100 − 60% × 4.500 = 3.100 − 2.700.'], ['t', 'Chênh lệch khác 50', '500 − 10% × 4.500 = 500 − 450.']],
    'Cổ tức bằng cổ phiếu': [['g', 'Kiến An chia cổ tức cổ phiếu 1.000', 'Nối tiếp ví dụ trên.'], ['g', 'Vốn góp 4.000, Đại An giữ 70%', 'Từ phần Tách chênh lệch.'], ['t', 'Vốn góp mới 5.000', '4.000 + 1.000.'], ['t', 'Chuyển sang 4118: 700', '70% × 1.000.'], ['t', 'Loại với đầu tư 2.800; NCI 1.500', '70% × 4.000; 30% × 5.000.']] },
  'Make up và Revert': {
    'Make up và Revert': null,
    'Make up': [['g', 'Đại An 25%, Cát Tường 5% Mỹ Hòa', 'Mỹ Hòa là công ty ví dụ.'], ['g', 'Cát Tường ghi 228 số 100', 'Giá gốc khoản 5%.'], ['g', 'Lãi thuộc phần 5% là 60, trong đó năm nay 20', 'Đã nhân 5%, không phải toàn bộ lãi của Mỹ Hòa.'], CT70, ['t', 'Tổng biểu quyết 30%', '25% + 5%.'], ['t', 'Lãi các năm trước 40: mẹ 28, NCI 12', '60 − 20; 70% × 40; 30% × 40.'], ['t', 'NCI trong lãi năm nay 6', '30% × 20.'], ['t', 'Giá trị sau Make up 160', '100 + 40 + 20.']],
    'Revert': [['g', 'Bảo Tín đã ghi tăng 50 theo vốn chủ: 30 các năm trước, 20 năm nay', 'Khoản đầu tư vào Quang Minh, công ty ví dụ.'], BT100, ['t', 'Đảo 50', '30 + 20.']],
    'Tự bật tắt': () => nLab('mk')() },
  'Mua rẻ và mua nhiều lần': {
    'Mua rẻ và mua qua': null,
    'Lãi mua rẻ': [['g', 'Đại An mua 100% Rạng Đông giá 800; vốn Rạng Đông 1.000', 'Giá trị hợp lý cho bằng giá trị ghi sổ.'], ['t', 'Lãi mua rẻ 200', '100% × 1.000 − 800.']],
    'Mua nhiều lần': [['g', 'Phần 30% cũ: giá gốc 300, theo vốn chủ 380, giá trị hợp lý 420', 'Ba số cho sẵn của Sao Mai, công ty ví dụ.'], ['g', 'Mua thêm 40% giá 600; giá trị hợp lý tài sản thuần 1.300', 'Cho sẵn.'], ['t', 'Ghi 421: 80', '380 − 300.'], ['t', 'Ghi 515: 40', '420 − 380.'], ['t', 'Giá phí 1.020', '420 + 600.'], ['t', 'Phần của Đại An 910', '(30% + 40%) × 1.300 = 70% × 1.300.'], ['t', 'LTTM 110', '1.020 − 910.']] },
  'Vốn công ty con biến động': {
    'Công ty con huy động': [['g', 'Tân Phú: tài sản thuần 1.000, 100 cổ phần, Đại An giữ 60%', 'Công ty ví dụ.'], ['g', 'Phát hành 25 cổ phần giá 20; Đại An mua 20, NCI mua 5', 'Giá và số cổ phần đặt ra.'], ['t', 'Thu về 500: Đại An 400, NCI 100', '25 × 20; 20 × 20; 5 × 20.'], ['t', 'Cổ phần sau phát hành: 80, 45, 125', '60 + 20; 40 + 5; 100 + 25.'], ['t', 'Tỷ lệ mới 64% và 36%', '80 / 125; 45 / 125.'], ['t', 'Tài sản thuần sau 1.500', '1.000 + 500.'], ['t', 'Phần của Đại An 600 thành 960, tăng 360', '60% × 1.000; 64% × 1.500.'], ['t', 'Chênh lệch −40', '360 − 400.'], ['t', 'Giá trị sổ sách mỗi cổ phần: 10 thành 12', '1.000 / 100; 1.500 / 125.'], ['t', 'NCI 400 thành 540, tăng 140', '40% × 1.000; 45 × 12; 540 − 400.']],
    'Công ty con mua cổ phiếu quỹ': [['g', 'Ưu Việt: tài sản thuần 1.000, Đại An giữ 60%', 'Công ty ví dụ.'], ['g', 'Mua lại 20% cổ phiếu từ NCI, giá 300', 'Đặt ra.'], ['t', 'Tài sản thuần còn 700', '1.000 − 300.'], ['t', 'Tỷ lệ mới 75%', '60% / (100% − 20%) = 60 / 80.'], ['t', 'Phần của Đại An 600 thành 525, giảm 75', '60% × 1.000; 75% × 700.']],
    'Công ty con đầu tư ngược': [['g', 'Bảo Tín mua cổ phiếu Đại An giá 100', 'Đặt ra để minh họa.'], ['t', 'Nợ 419, Có 228: 100', 'Chuyển đúng giá mua.']],
    'Cổ tức ưu đãi': [['g', 'Vạn Xuân: LNST 500, cổ tức ưu đãi 50, NCI giữ 30% phổ thông', 'Công ty ví dụ; toàn bộ ưu đãi do NCI giữ.'], ['g', 'Cổ tức ưu đãi các kỳ trước chưa trả 40', 'Tình huống thứ hai, cho sẵn.'], ['t', 'Còn lại 450', '500 − 50.'], ['t', 'NCI 185', '50 + 30% × 450 = 50 + 135.']],
    'Quỹ khen thưởng': [['g', 'Vĩnh An phải trích quỹ 100; Đại An giữ 70%', 'Công ty ví dụ.'], ['t', 'Mẹ chịu 70, NCI chịu 30', '100 × 70%; 100 × 30%.']] },
  'Đổi trạng thái': {
    'Mất kiểm soát': [['g', 'Đại An giữ 60% Hoa Sen, giá gốc 600', 'Hoa Sen là công ty ví dụ.'], ['g', 'Tài sản thuần ngày mua 1.000, ngày bán 1.500; không có LTTM', 'Cho sẵn.'], ['g', 'Bán 20% giá 400', 'Cho sẵn.'], ['t', 'Còn lại 40%', '60% − 20%.'], ['t', 'Lãi trên BCTC riêng 200', '400 − 600 × 20 / 60 = 400 − 200.'], ['t', 'Lãi trên hợp nhất 100', '400 − 20% × 1.500 = 400 − 300.'], ['t', 'Phải giảm 100', '200 − 100.']],
    'Bút toán từ ngày mất': [['g', 'Giá gốc 600 cho 60%; tài sản thuần 1.000 và 1.500', 'Từ bảng số liệu Hoa Sen ở đầu bài.'], ['t', 'Phần 40% theo vốn chủ 600, theo giá gốc 400', '40% × 1.500; 600 × 40 / 60.'], ['t', 'Nợ 222: 200', '600 − 400.'], ['t', 'Nợ 515: 100', 'Số phải giảm lãi ở phần trên.'], ['t', 'Có 421: 300', '200 + 100, bằng 60% × (1.500 − 1.000).']],
    'Mua thêm khi vẫn': [['g', 'Mua thêm 10% giá 180, tài sản thuần 1.500', 'Đặt ra cho ví dụ này.'], ['t', 'NCI giảm 150', '10% × 1.500.'], ['t', 'Nợ 421: 30', '180 − 150.']],
    'NCI khi tỷ lệ': [['g', 'Liên Minh: NCI 40% đến 30/6, mua thêm 10% ngày 1/7', 'Khác tỷ lệ Liên Minh ở bài Phạm vi và tỷ lệ.'], ['g', 'Lãi 6 tháng đầu 100, 6 tháng cuối 200, cổ tức 50', 'Cho sẵn.'], ['t', 'NCI từ 1/7 là 30%', '40% − 10%.'], ['t', '40, 60, 15', '100 × 40%; 200 × 30%; 50 × 30%.'], ['t', 'NCI tăng 85; tổng 250', '40 + 60 − 15; 100 + 200 − 50.']],
    'Tự đổi số': () => nCalc('nci')() },
  'Chuyển giao trong tập đoàn': {
    'Chuyển giao công ty con': [['g', 'Xuân Hòa: giá gốc 500, tài sản thuần 600, giá bán 650', 'Công ty ví dụ, Cát Tường giữ 100%.'], CT70],
    'Con cấp 2 thành': [['g', 'Giá gốc 500, tài sản thuần 600, giá bán 650', 'Từ bảng số liệu đầu bài.'], CT70, ['t', 'Lãi phải loại 150', '650 − 500.'], ['t', 'NCI trước 180, sau 195, tăng 15', '30% × 600; 30% × 650; 195 − 180.']] },
  'Sáp nhập công ty con': {
    'Sáp nhập công ty con': [['g', 'Quế Lâm là con 100%, giá gốc 1.000, tài sản 1.800, nợ 500', 'Công ty ví dụ.'], ['q', 'Tối đa 10 năm', 'TT99 Điều 23 khoản 1.']],
    'Dưới kiểm soát chung': [['g', 'Tài sản 1.800, nợ 500, giá gốc 1.000', 'Từ tình huống đầu bài.'], ['g', 'Kết chuyển đều 10 năm', 'Chọn mức tối đa.'], ['t', 'Tài sản thuần 1.300', '1.800 − 500.'], ['t', 'Có 4118: 300', '1.300 − 1.000.'], ['t', 'Mỗi năm 30', '300 / 10.']],
    'Không dưới kiểm soát': [['g', 'Giá phí 1.500, giá trị hợp lý tài sản thuần 1.400', 'Giả sử mua từ bên ngoài.'], ['t', 'LTTM 100', '1.500 − 1.400.']],
    'Giao dịch nội bộ và thuế': [['g', 'Hàng giá vốn 100, giá bán 150', 'Quế Lâm bán cho Đại An, chưa bán ra.'], ['g', 'Quế Lâm còn nợ Đại An 200', 'Minh họa thêm, không nằm trong tài sản 1.800.'], ['t', 'Lãi chưa thực hiện 50; giá trị hàng 100', '150 − 100; 150 − 50.'], ['t', 'Chênh lệch tạm thời 50', '150 − 100, nếu cơ sở tính thuế vẫn là 150.']] },
  'Thu chi khác chỉ tiêu': {
    'Các tình huống': [['g', 'Phí nhãn hiệu 120', 'Đại An thu của Bảo Tín.'], ['g', 'Dịch vụ 80', 'Bút toán tự động đã ghi vào 632, bên mua ghi 642.'], ['g', 'Phí 50 ghi vào 641', 'Một đơn vị ghi khác các đơn vị còn lại.'], ['g', 'Dịch vụ 30', 'Cát Tường ghi 711, Đông Hải ghi 641.'], ['g', 'Phí 15 chỉ ghi ở một phía', 'Đông Hải đã ghi, Đại An chưa ghi.'], ['t', 'Số trong bút toán', 'Bằng đúng số của từng tình huống.']] },
  'Dự phòng nội bộ': {
    'Dự phòng nội bộ': [['g', 'Đại An trích dự phòng 100 cho phải thu Cát Tường', 'Không có trên bộ số mẫu.'], THUE, ['t', 'Thuế hoãn lại 20', '100 × 20%.'], ['t', 'LNST tăng 80', '100 − 20.']],
    'Năm phát sinh': [['g', 'Dự phòng phải thu 100, dự phòng đầu tư vào Bảo Tín 200', 'Đại An đã trích trên sổ riêng.'], THUE, ['t', 'Thuế hoãn lại 20 và 40', '100 × 20%; 200 × 20%.']],
    'Năm sau': [['g', 'Dự phòng 100 vẫn còn trên sổ', 'Nối tiếp năm phát sinh.'], ['t', 'Thuế 20', '100 × 20%.'], ['t', 'Ảnh hưởng tới 421: 80', '100 − 20.']],
    'Năm đơn vị hoàn nhập': [['g', 'Đại An hoàn nhập 30 trong số 100', 'Nối tiếp ví dụ trên.'], THUE, ['t', 'Số dư còn 70', '100 − 30.'], ['t', 'Thuế đầu năm 20, cuối năm 14, giảm 6', '100 × 20%; 70 × 20%; 20 − 14.']],
    'Tự bật tắt': () => nLab('dp')(), 'Tự đổi số': () => nCalc('dp')() },
  'Hàng thành TSCĐ, góp vốn, dự phòng hàng': {
    'Hàng tồn kho thành': [['g', 'Giá vốn 800, giá bán 1.000, khấu hao 5 năm từ đầu năm', 'Đại An bán cho Bảo Tín, không có trên bộ số mẫu.'], THUE, ['t', 'Lãi trong nguyên giá 200', '1.000 − 800.'], ['t', 'Khấu hao thừa 40 mỗi năm', '1.000 / 5 − 800 / 5 = 200 / 5.'], ['t', 'Còn lại 160, thuế 32', '200 − 40; 160 × 20%.'], ['g', 'Thiết bị nguyên giá 1.000, hao mòn 400, bán 800, khấu hao tiếp 5 năm', 'Cát Tường bán cho Đại An, không có trên bộ số mẫu.'], ['t', 'Giá trị còn lại 600, lãi 200, khấu hao thừa 40', '1.000 − 400; 800 − 600; 200 / 5.'], ['q', 'Ảnh hưởng đến NCI', 'TT202 Điều 27 khoản 2 điểm g.']],
    'Góp vốn bằng tài sản': [['g', 'TSCĐ còn lại 600, đánh giá 800', 'Đại An góp vào công ty con.'], ['t', 'Lãi phải loại 200', '800 − 600.']],
    'Dự phòng giảm giá': [['g', 'Giá gốc bên bán 80, giá bên mua 100', 'Hàng chưa bán ra ngoài.'], ['g', 'Giá trị thuần 70 hoặc 90', 'Hai trường hợp để so sánh.'], ['t', 'Bên mua trích 30 hoặc 10', '100 − 70; 100 − 90.'], ['t', 'Hợp nhất giữ 10 hoặc 0', '80 − 70; 90 cao hơn 80 nên không cần.'], ['t', 'Phải loại 20 hoặc 10', '30 − 10; 10 − 0.']],
    'Bảo hành': [['g', 'Phí bảo hành 50', 'Đơn vị B làm cho đơn vị A.'], ['t', 'Nợ 511, Có 641: 50', 'Loại đúng số hai bên đã ghi.']] },
  'Ngân hàng thành viên': {
    'Ngân hàng thành viên': [['g', 'Cho vay Bảo Tín 300, Cát Tường 80, khách ngoài 480', 'Khải Hoàn là ngân hàng ví dụ; bộ số mẫu dùng ngân hàng Ngọc Ánh ở bài 5.']],
    'Bộ bút toán': [['g', 'Đại An gửi 500; lãi tiền gửi 25', 'Hai bên ghi bằng nhau.'], ['g', 'Bảo Tín vay 300, Cát Tường vay 80, khách ngoài vay 480', 'Danh sách khế ước ở đầu bài.'], ['g', 'Lãi cho vay 30; lãi dự thu, dự trả 12', 'Hai bên ghi bằng nhau.'], ['t', 'Loại khoản vay 380', '300 + 80.']],
    'Tự bật tắt': () => nLab('bank')() },
  'Công trình và tài sản nội bộ': {
    'Công trình và tài sản': [['g', 'Trường Sơn xuất hóa đơn 1.000, biên lãi 10%', 'Nhà thầu ví dụ, không có trong bộ số mẫu.'], THUE, ['t', 'Lãi 100, giá vốn 900', '1.000 × 10%; 1.000 − 100.'], ['t', 'Thuế hoãn lại 20', '100 × 20%.']],
    'Công trình': [['g', 'Hóa đơn 1.000, biên lãi 10%', 'Từ tình huống đầu bài.'], THUE, ['t', 'Giá vốn 900, giảm XDCB 100', '1.000 − 100; 1.000 × 10%.'], ['t', 'Thuế hoãn lại 20', '100 × 20%.']],
    'Bất động sản đầu tư': [['g', 'Tòa nhà: nguyên giá 800, hao mòn 300, tiền thuê năm nay 60', 'Đại An cho Bảo Tín thuê, đặt ra cho ví dụ.'], ['t', 'Số trong bút toán', 'Chuyển đúng nguyên giá, hao mòn và tiền thuê.']],
    'Tự bật tắt': () => nLab('ct')() },
  'Chuyển đổi ngoại tệ': {
    'Chuyển đổi báo cáo': [['g', 'Hoàng Mai USD: tài sản 1.000, nợ 400, vốn góp 500 (nghìn USD)', 'Công ty ví dụ, Đại An giữ 80%.'], ['g', 'Tỷ giá 25, 24, 20 (nghìn VND/USD)', 'Cuối kỳ, bình quân, ngày mua. Số tròn để dễ tính, không phải tỷ giá thật.'], ['t', 'Tài sản thuần 600; lãi năm nay 100', '1.000 − 400; 600 − 500.'], ['t', '25.000; 10.000; 15.000', '1.000 × 25; 400 × 25; 600 × 25.'], ['t', 'Vốn góp 10.000, lợi nhuận 2.400', '500 × 20; 100 × 24.'], ['t', 'Chênh lệch quy đổi 2.600', '15.000 − 10.000 − 2.400.'], ['t', 'NCI 520, công ty mẹ 2.080', '2.600 × 20%; 2.600 − 520.']],
    'Phần của cổ đông': [['t', 'Chênh lệch quy đổi 2.600', 'Tính ở phần đầu bài.'], ['g', 'NCI 20%', 'Đại An giữ 80% Hoàng Mai.'], ['t', '520', '2.600 × 20%.']],
    'Tự đổi số': () => nCalc('fx')() },
  'Chuẩn hóa số liệu': {
    'Khác chính sách': [['g', 'Số treo ở 242 là 100, trong đó các năm trước 60', 'Công ty con ví dụ.'], ['t', 'Phần năm nay 40', '100 − 60.']] },
  'Thuyết minh và bên liên quan': {
    'Tách theo ngày': [['g', 'Đại An bán cho Mỹ Hòa 1.200, trong đó 200 trước 1/3', 'Mỹ Hòa là công ty ví dụ.'], ['t', 'Phần phải loại 1.000', '1.200 − 200.']],
    'Biến động vốn chủ': [['g', 'Số điều chỉnh cuối kỳ 700, đầu kỳ 500', 'Dòng 4111 của bút toán cổ tức cổ phiếu, số ví dụ.'], ['t', 'Biến động 200', '700 − 500.']] },
  'Thay đổi theo TT99': {
    'Đổi mã chỉ tiêu': [['q', 'Mã cũ và mã mới', 'TT200, TT202; mẫu B 01-DN của TT99 và mẫu B 01-DN/HN của TT43/2026. Không có số tiền.']],
    'Năm đầu áp dụng': [['g', 'Bảo Tín còn phải trả Đại An cổ tức 50', 'Số đặt cho ví dụ đổi mã.'], ['q', 'Số hiệu tài khoản', 'TT99 Điều 29 và Phụ lục II.']] },
  'Hợp nhất mở rộng': { 'Hợp nhất mở rộng': () => nXt(), 'NCI theo từng': () => nXt(),
    '#a-x1': [['g', 'Bảng hợp nhất mở rộng', 'Bộ số nhỏ của bài này.'], ['t', 'Đáp án', 'Cộng các bút toán ghi 429, xem bảng NCI theo từng tình huống.']], '#a-x2': [['g', 'Bảng hợp nhất mở rộng', 'Bộ số nhỏ của bài này, dòng 241.'], ['t', 'Đáp án', 'Cột đơn vị cộng cột bút toán của dòng 241.']] },
  'Từ cộng ngang đến hợp nhất': {
    'Bài tổng hợp': () => nTongHop(), 'Bảng đi từ': () => nTongHop(),
    '#a-cap1': [['g', 'Lãi ba đơn vị và các sự kiện', 'Hai bảng số liệu ở đầu bài.'], ['t', 'Đáp án', 'Tự tính rồi bấm Kiểm tra để xem từng bước.']], '#a-cap2': [['g', 'Lãi ba đơn vị và các sự kiện', 'Hai bảng số liệu ở đầu bài.'], ['t', 'Đáp án', 'Tự tính rồi bấm Kiểm tra để xem từng bước.']], '#a-cap3': [['g', 'Lãi ba đơn vị và các sự kiện', 'Hai bảng số liệu ở đầu bài.'], ['t', 'Đáp án', 'Tự tính rồi bấm Kiểm tra để xem từng bước.']] },
};
// Danh muc vi du bai Tinh ty le: hien du tung dong de biet so nao cho san
const nPll = () => nNguon([['g', 'Tỷ lệ, tài khoản đang ghi và giá trị ghi sổ của từng khoản', 'Danh mục ví dụ riêng của bài, xem bảng dưới. Không nằm trên WP.'], ['b', 'Lợi ích của Đại An tại Bảo Tín 100%, Cát Tường 70%, Đông Hải 60%', 'Tỷ lệ của tập đoàn mẫu.', W_TL()],
  ['t', 'Tổng biểu quyết', 'Cộng tỷ lệ các đơn vị cùng nắm một công ty. Ví dụ Thiên Nga: 30% + 25% = 55%.'], ['t', 'Lợi ích của Đại An', 'Lợi ích tại đơn vị nắm × tỷ lệ đơn vị đó nắm, rồi cộng. Ví dụ Thiên Nga: 100% × 30% + 70% × 25% = 30% + 17,5% = 47,5%.'], ['t', 'Số tiền trong bút toán', 'Bằng giá trị ghi sổ của khoản phải phân loại lại. Chuyển sang công ty con thì chia: Thiên Nga 70% × 250 = 175 vào 221, 30% × 250 = 75 vào 429.'], ['q', 'Ngưỡng 50% và 20%', 'TT202 Điều 9; VAS 07.']])
  + nGap('Danh mục giả định', nBang(['Công ty', 'Đơn vị nắm', 'Tỷ lệ', 'Đang ghi là', 'Giá trị ghi sổ', 'Hồ sơ'], PLL.map(x => [x.dt, x.dv, pcVN(x.tl), x.ghi, x.gt, x.hs || ''])), true)
  + nGap('Cách tính hai tỷ lệ của từng công ty', nBang(['Công ty', 'Tổng biểu quyết', 'Lợi ích của Đại An'], [...new Set(PLL.map(x => x.dt))].map(d => { const r = PLL.filter(x => x.dt === d), tong = f => pcVN(r.reduce((s, x) => s + f(x), 0)), bq = r.map(x => pcVN(x.tl)).join(' + '), li = r.map(x => `${pcVN(PLL_LOI_ICH[x.dv])} × ${pcVN(x.tl)}`).join(' + '); return [d, r.length > 1 ? `${bq} = ${tong(x => x.tl)}` : bq, `${li} = ${tong(x => PLL_LOI_ICH[x.dv] * x.tl)}`]; })), true);
const nTongHop = () => nNguon([['g', 'Lãi sau thuế: Đại An 500, Bảo Tín 200, Cát Tường 300', 'Số tròn cho bài tổng hợp, khác bộ số mẫu.'], ['g', 'Các sự kiện trong năm', 'Số liệu ở bảng sự kiện của bài đều cho sẵn: cổ tức 100; lãi trong tồn kho 50; lãi năm trước đã thực hiện 25; dự phòng 100; phân bổ LTTM 30; phần lãi liên kết 45.'], CT70, BT100, THUE,
  ['t', 'Cột Ảnh hưởng ở bảng cuối bài', 'Tính từ các số trên, cột Vì sao ghi phép tính. Nên tự làm trước khi xem.']]);
