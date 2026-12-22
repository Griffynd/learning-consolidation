// Ly thuyet co ban dat o dau moi bai (v41). Khoa la tieu de bai trong LESSONS.
// Tao boi: Ngo Ba Hung - Ngay: 2026-11-12
// y: y chinh mot cau; n: nguyen tac; b: but toan khung (neu co); c: can cu.
const LY_THUYET = {
  'Tập đoàn mẫu': {
    y: 'Báo cáo tài chính hợp nhất trình bày cả tập đoàn như một doanh nghiệp duy nhất, nên trước hết phải biết đơn vị nào thuộc tập đoàn và thuộc loại nào.',
    n: [
      'Công ty mẹ là đơn vị kiểm soát, tức có quyền chi phối chính sách tài chính và hoạt động của đơn vị khác để thu lợi ích.',
      'Công ty con là đơn vị bị kiểm soát: công ty mẹ nắm trực tiếp hoặc gián tiếp qua công ty con khác trên 50% quyền biểu quyết, trừ trường hợp chứng minh được tỷ lệ đó không tạo quyền kiểm soát (TT202 Điều 9 khoản 1). Công ty con được hợp nhất toàn bộ.',
      'Công ty liên kết là đơn vị tập đoàn có ảnh hưởng đáng kể nhưng không kiểm soát, nắm từ 20% quyền biểu quyết trở lên theo VAS 07 đoạn 04, phần sở hữu tính gộp của công ty mẹ và các công ty con (TT202 Điều 61 khoản 3). Liên kết không hợp nhất mà ghi theo phương pháp vốn chủ sở hữu.',
      'Dưới 20% và không có ảnh hưởng đáng kể là đầu tư khác, giữ theo giá gốc (VAS 07 đoạn 04).',
      'Phân loại xét trên toàn tập đoàn: tính tỷ lệ sở hữu (nhân theo chuỗi) trước, rồi xét tỷ lệ biểu quyết (cộng phần của các công ty con nắm). Biểu quyết trên 50% là công ty con, từ 20% đến 50% là liên kết, kể cả khi tỷ lệ sở hữu thấp hơn (TT202 Điều 9 khoản 1; VAS 07 đoạn 04).',
    ],
    c: 'VAS 25 đoạn 03, 09; VAS 07 đoạn 03, 04; Thông tư 202/2014/TT-BTC Điều 8, Điều 9 khoản 1, Điều 61.',
  },
  'Cộng ngang': {
    y: 'Cộng ngang là cộng từng chỉ tiêu của công ty mẹ và các công ty con, là điểm xuất phát của bảng hợp nhất.',
    n: [
      'Chỉ cộng công ty mẹ và công ty con. Công ty liên kết không cộng ngang.',
      'Các đơn vị phải dùng cùng hệ thống tài khoản, cùng chính sách kế toán và cùng ngày kết thúc kỳ. Khác thì chuẩn hóa trước khi cộng.',
      'Công ty con được cộng 100% số liệu, kể cả khi mẹ chỉ nắm một phần. Phần không thuộc mẹ được tách sang cổ đông không kiểm soát ở bước sau.',
      'Số cộng ngang chưa phải số hợp nhất: còn khoản đầu tư của mẹ, vốn của con và mọi giao dịch nội bộ bị tính hai lần.',
    ],
    c: 'VAS 25 đoạn 12, 16, 18; Thông tư 202/2014/TT-BTC Điều 10 khoản 1, 4, 5, 11; Điều 11 khoản 1.',
  },
  'Đầu tư và LTTM': {
    y: 'Khoản đầu tư của mẹ và phần vốn chủ tương ứng của con tại ngày mua là hai mặt của cùng một giá trị, nên phải loại trừ lẫn nhau. Phần chênh lệch là lợi thế thương mại.',
    n: [
      'Tài sản thuần của công ty con tại ngày mua được xác định theo giá trị hợp lý.',
      'Lợi thế thương mại = giá phí khoản đầu tư − phần sở hữu của mẹ trong giá trị hợp lý tài sản thuần tại ngày mua.',
      'Cổ đông không kiểm soát tại ngày mua = tỷ lệ của họ × giá trị hợp lý tài sản thuần.',
      'Lợi thế thương mại được phân bổ dần vào chi phí quản lý doanh nghiệp, không quá 10 năm. Phần đã phân bổ các năm trước được ghi lại qua lợi nhuận chưa phân phối.',
      'Số loại trừ chỉ lấy vốn chủ tại ngày mua. Lãi của con sau ngày mua không bị loại mà chia cho công ty mẹ và cổ đông không kiểm soát theo tỷ lệ.',
    ],
    b: [
      'Loại trừ: Nợ 411, 421 và các quỹ (phần của mẹ tại ngày mua), Nợ 279 lợi thế thương mại / Có 221 đầu tư vào công ty con',
      'Phân bổ năm nay: Nợ 642 / Có 279',
      'Phân bổ lũy kế các năm trước: Nợ 421 / Có 279',
    ],
    c: 'VAS 11 đoạn 24, 36, 50, 53; VAS 25 đoạn 12; Thông tư 202/2014/TT-BTC Điều 10 khoản 7 đến 9, Điều 14, Điều 16, Điều 20.',
  },
  'Hàng tồn kho nội bộ': {
    y: 'Với tập đoàn, bán hàng giữa các đơn vị chỉ là chuyển kho. Doanh thu, giá vốn nội bộ phải loại, và lãi chỉ được ghi khi hàng đã bán ra ngoài tập đoàn.',
    n: [
      'Loại toàn bộ doanh thu và giá vốn của giao dịch bán hàng nội bộ.',
      'Hàng mua nội bộ còn tồn cuối kỳ đang mang lãi của bên bán. Phần lãi chưa thực hiện này phải loại khỏi giá trị hàng tồn kho.',
      'Loại lãi chưa thực hiện làm lợi nhuận hợp nhất thấp hơn lợi nhuận đã tính thuế, nên phát sinh tài sản thuế thu nhập hoãn lại.',
      'Bán lỗ, giá trị thuần lớn hơn giá gốc bên bán: loại khoản lỗ, ghi thuế thu nhập hoãn lại phải trả.',
      'Bán lỗ, giá trị thuần nhỏ hơn giá gốc bên bán: giữ khoản lỗ, chỉ loại doanh thu và giá vốn.',
      'Khi công ty con có cổ đông không kiểm soát là bên bán, lãi chưa thực hiện ảnh hưởng cả phần của cổ đông không kiểm soát.',
    ],
    b: [
      'Loại doanh thu, giá vốn nội bộ: Nợ 511 / Có 632',
      'Loại lãi chưa thực hiện trong hàng tồn: Nợ 632 / Có 156',
      'Thuế hoãn lại: Nợ 243 / Có 821',
    ],
    c: 'VAS 25 đoạn 14, 15; VAS 17 đoạn 16, 33; Thông tư 202/2014/TT-BTC Điều 26.',
  },
  'Công nợ và vay nội bộ': {
    y: 'Một đơn vị trong tập đoàn không thể nợ chính mình, nên mọi khoản phải thu, phải trả, cho vay, đi vay giữa các đơn vị phải bù trừ về 0.',
    n: [
      'Bù trừ phải thu nội bộ với phải trả nội bộ, cho vay nội bộ với vay nội bộ.',
      'Lãi vay nội bộ vào chi phí tài chính: loại với doanh thu tài chính của bên cho vay. Lãi đã vốn hóa vào công trình: loại khỏi giá trị công trình, trừ khi bên cho vay đi vay lại của bên ngoài (TT202 Điều 31 khoản 5).',
      'Hai bên ghi lệch nhau thì tìm nguyên nhân trước (tiền hoặc hàng đang đi đường, ghi sai đối tượng, khác thời điểm ghi nhận), điều chỉnh xong mới bù trừ.',
      'Phần còn lại sau bù trừ phải trình bày đúng ngắn hạn và dài hạn.',
      'Công nợ với bên ngoài tập đoàn: mỗi đơn vị tự bù trừ 131 với 331 của cùng một công ty bên ngoài nếu đủ điều kiện. Không lấy phải thu của đơn vị này trừ phải trả của đơn vị khác (TT99 Điều 20 khoản 5).',
      'Ngân hàng con: tiền gửi của đơn vị trong tập đoàn bù trừ với tiền gửi của khách hàng, khoản ngân hàng cho đơn vị vay bù trừ với khoản vay của đơn vị; thu lãi của ngân hàng là doanh thu, chi lãi là giá vốn (WP 24400.T03).',
    ],
    b: [
      'Bù trừ công nợ theo từng cặp tài khoản: Nợ 331 / Có 131, Nợ 338 / Có 138',
      'Bù trừ khoản vay: Nợ 341NB / Có 1283NB',
      'Loại lãi vay nội bộ: Nợ 515 / Có 635',
    ],
    c: 'VAS 25 đoạn 14; Thông tư 202/2014/TT-BTC Điều 31, Điều 32; Thông tư 99/2025/TT-BTC Điều 20 khoản 5.',
  },
  'Ma trận công nợ': {
    y: 'Khi có nhiều đơn vị, đối chiếu công nợ nội bộ phải làm theo từng cặp bên phải thu và bên phải trả.',
    n: [
      'Lập ma trận: dòng là bên phải thu, cột là bên phải trả, mỗi ô so số hai bên ghi (TT202 Điều 32 khoản 2: lập bảng tổng hợp và đối chiếu số dư nội bộ trước khi loại trừ).',
      'Tổng phải thu nội bộ bằng tổng phải trả nội bộ chưa chắc từng cặp đã khớp: lệch ở hai cặp có thể bù nhau.',
      'Bắt buộc tìm ra nguyên nhân của mọi khoản lệch, dù nhỏ, rồi xử lý theo đúng nguyên nhân; không được bù trừ cho tròn.',
    ],
    c: 'Thông tư 202/2014/TT-BTC Điều 32 khoản 2.',
  },
  'Cổ tức nội bộ': {
    y: 'Cổ tức công ty con trả cho công ty mẹ chỉ là chuyển tiền trong tập đoàn, không tạo ra thu nhập cho tập đoàn.',
    n: [
      'Loại doanh thu tài chính mẹ đã ghi từ cổ tức của con, đồng thời ghi lại lợi nhuận chưa phân phối mà con đã chia.',
      'Cổ tức đã có quyền nhận mà chưa trả tiền: loại thêm khoản phải thu của mẹ với khoản phải trả của con (TT202 Điều 30 khoản 1).',
      'Phần cổ tức con trả cho cổ đông không kiểm soát là khoản trả ra ngoài tập đoàn, làm giảm phần của cổ đông không kiểm soát.',
      'Cổ tức nhận từ công ty liên kết không ghi vào thu nhập mà làm giảm giá trị khoản đầu tư theo phương pháp vốn chủ.',
    ],
    b: [
      'Loại cổ tức con trả mẹ: Nợ 515 / Có 421',
      'Phần trả cho cổ đông không kiểm soát: Nợ 429 / Có 421',
    ],
    c: 'VAS 25 đoạn 14; VAS 07 đoạn 06; VAS 23 đoạn 03, 10, 11; Thông tư 202/2014/TT-BTC Điều 30 khoản 1, 3 điểm a; Điều 66 khoản 1 điểm d; Thông tư 99/2025/TT-BTC Phụ lục II, nguyên tắc kế toán các khoản đầu tư vào đơn vị khác khoản 5, tài khoản 332.',
  },
  'Cổ đông không kiểm soát': {
    y: 'Công ty con được hợp nhất 100% số liệu, rồi phần không thuộc công ty mẹ được tách ra thành lợi ích cổ đông không kiểm soát (NCI).',
    n: [
      'NCI được trình bày trong vốn chủ sở hữu, tách riêng khỏi phần của chủ sở hữu công ty mẹ. Lợi nhuận sau thuế cũng tách phần của mẹ và phần của NCI.',
      'NCI tính theo tỷ lệ lợi ích, tức nhân theo chuỗi, không theo tỷ lệ biểu quyết.',
      'NCI cuối kỳ = NCI tại ngày mua + phần lãi sau ngày mua − cổ tức đã chia cho NCI ± biến động vốn khác.',
      'Phần lãi của NCI tính trên lãi của con đã điều chỉnh các giao dịch nội bộ mà con là bên bán.',
      'Khi lỗ vượt phần vốn của NCI, VAS 25 và TT202 xử lý khác nhau.',
    ],
    b: ['Tách phần lãi trong kỳ của NCI: Nợ Lợi nhuận sau thuế của cổ đông không kiểm soát (mã 62) / Có 429'],
    c: 'VAS 25 đoạn 12, 23; Thông tư 202/2014/TT-BTC Điều 9, Điều 21, Điều 22.',
  },
  'Công ty liên kết': {
    y: 'Công ty liên kết không cộng ngang. Khoản đầu tư được ghi theo phương pháp vốn chủ sở hữu. Có nguyên tắc chỉ làm năm mua, có nguyên tắc năm nào cũng làm, có nguyên tắc chỉ làm khi phát sinh.',
    n: [
      'Chỉ năm mua: ghi khoản đầu tư theo giá gốc và tính lợi thế thương mại một lần. Lợi thế thương mại nằm trong giá trị đầu tư, các năm sau không phân bổ. Nếu mua rẻ thì ghi lãi ngay trong năm mua.',
      'Mỗi năm: tăng, giảm khoản đầu tư theo phần lãi, lỗ của nhà đầu tư trong kết quả năm nay của liên kết. Năm mua chỉ tính từ ngày mua.',
      'Từ năm thứ hai: ghi lại phần lũy kế các năm trước vào lợi nhuận chưa phân phối (421), vì bút toán hợp nhất không vào sổ đơn vị.',
      'Khi có quyền nhận cổ tức: giảm giá trị khoản đầu tư, không ghi vào thu nhập. Năm không chia thì không có bút toán.',
      'Khi mua bán có lãi với liên kết mà hàng chưa bán ra ngoài: chỉ loại lãi chưa thực hiện theo tỷ lệ sở hữu của nhà đầu tư, không loại toàn bộ.',
      'Khi phần lỗ làm khoản đầu tư về 0: dừng ghi lỗ; phần lỗ chưa ghi theo dõi ngoài sổ và phải bù hết trước khi ghi lãi trở lại. Nếu nhà đầu tư trả nợ thay: đã cam kết gánh lỗ hoặc không đòi lại thì ghi chi phí; liên kết cam kết hoàn trả thì ghi phải thu và xét dự phòng (TT202 Điều 66, TT43/2026 sửa).',
      'Trình bày mỗi năm: khoản đầu tư trên BS ở mã số 262; phần lãi, lỗ trên PL ở dòng riêng, mã số 27 (TT43/2026). Bài viết tắt dòng PL này là LK.',
    ],
    b: [
      'Mỗi năm, phần lãi năm nay: Nợ 222 (BS) / Có Phần lãi trong công ty liên kết (PL, mã số 27)',
      'Từ năm thứ hai, phần lãi các năm trước: Nợ 222 (BS) / Có 421 (BS)',
      'Khi có quyền nhận cổ tức: Nợ 515 (PL) / Có 222 (BS)',
    ],
    c: 'VAS 07 đoạn 03, 06, 09, 17, 22; VAS 14 đoạn 25; Thông tư 202/2014/TT-BTC Điều 62, Điều 65, Điều 66, Điều 67; Thông tư 43/2026/TT-BTC Điều 1 khoản 11, Phụ lục I.',
  },
  'Thực hành bảng hợp nhất': {
    y: 'Bảng hợp nhất = số cộng ngang + các bút toán điều chỉnh. Mỗi bút toán phải cân Nợ, Có; sau điều chỉnh, tổng tài sản phải bằng tổng nguồn vốn.',
    n: [
      'Mỗi bút toán điều chỉnh chỉ ghi trên bảng hợp nhất, không ghi vào sổ của đơn vị nào.',
      'Sau điều chỉnh, các tài khoản nội bộ (đầu tư vào công ty con, phải thu, phải trả, vay nội bộ) phải về 0.',
      'Năm sau phải lập lại các bút toán của năm trước, phần ảnh hưởng tới lãi lỗ năm trước được ghi qua lợi nhuận chưa phân phối đầu kỳ.',
    ],
    c: 'Thông tư 202/2014/TT-BTC Điều 11, Điều 12, Điều 33.',
  },
  'Báo cáo hợp nhất': {
    y: 'Từ bảng hợp nhất lập ra bộ báo cáo tài chính hợp nhất, trình bày theo mẫu như báo cáo của một doanh nghiệp.',
    n: [
      'Bài lập hai báo cáo: Báo cáo tình hình tài chính và Báo cáo kết quả hoạt động kinh doanh hợp nhất.',
      'Vốn chủ sở hữu và lợi nhuận sau thuế đều tách phần của chủ sở hữu công ty mẹ và phần của cổ đông không kiểm soát.',
      'Lợi thế thương mại và khoản đầu tư vào liên kết theo phương pháp vốn chủ là những dòng chỉ có trên báo cáo hợp nhất.',
      'Số cuối kỳ được chốt làm số đầu kỳ của năm sau.',
    ],
    c: 'VAS 21 đoạn 07, 25, 26; VAS 25 đoạn 12; Thông tư 202/2014/TT-BTC Điều 11 khoản 7, Điều 13; Thông tư 43/2026/TT-BTC Điều 1 khoản 5, Phụ lục I.',
  },
  'Phạm vi và tỷ lệ': {
    y: 'Phạm vi hợp nhất gồm công ty mẹ và mọi công ty con. Có hai loại tỷ lệ, mỗi loại dùng vào một việc.',
    n: [
      'Tỷ lệ biểu quyết dùng để xét có kiểm soát hay ảnh hưởng đáng kể hay không, tức để phân loại.',
      'Tỷ lệ lợi ích (sở hữu) dùng để chia lãi và tài sản thuần giữa công ty mẹ và cổ đông không kiểm soát.',
      'Tỷ lệ biểu quyết là bước đầu; kết luận cuối cùng theo quyền kiểm soát, phải có hồ sơ như điều lệ, thỏa thuận, quyền bổ nhiệm (TT202 Điều 8 khoản 1, Điều 9 khoản 1).',
      'Đơn vị hạch toán phụ thuộc không phải công ty con: số của nó đã nằm trong báo cáo của đơn vị cấp trên.',
    ],
    c: 'VAS 25 đoạn 03, 09, 20; Thông tư 202/2014/TT-BTC Điều 9, Điều 10 khoản 1, 2, 4, 6; Thông tư 99/2025/TT-BTC Điều 24.',
  },
  'Tính tỷ lệ và phân loại lại': {
    y: 'Mỗi đơn vị chỉ thấy phần mình đầu tư. Trên tập đoàn phải gộp tất cả các bên cùng nắm một công ty rồi mới phân loại lại.',
    n: [
      'Bước 1: tính tỷ lệ sở hữu của mẹ, cộng phần trực tiếp với tích theo chuỗi qua từng đơn vị trung gian.',
      'Bước 2: phân loại sơ bộ theo tỷ lệ sở hữu.',
      'Bước 3: tính tỷ lệ biểu quyết, cộng đủ phần của các đơn vị mà tập đoàn kiểm soát.',
      'Bước 4: biểu quyết qua mức 50% hoặc 20% khác với bước 2 thì phân loại lại theo biểu quyết (TT202 Điều 9 khoản 1; VAS 07 đoạn 04).',
      'Một công ty chỉ có một kết luận trên tập đoàn. Đơn vị nào ghi khác kết luận đó thì phải phân loại lại khoản đầu tư của đơn vị mình.',
    ],
    b: [
      'Đầu tư khác sang công ty con: Nợ 221 / Có 228',
      'Đầu tư khác sang liên kết: Nợ 222 / Có 228',
      'Liên kết sang công ty con, đơn vị ghi giá gốc: Nợ 221 / Có 222',
      'Liên kết sang đầu tư khác, đơn vị ghi giá gốc: Nợ 228 / Có 222',
    ],
    c: 'VAS 25 đoạn 09; VAS 07 đoạn 04; Thông tư 202/2014/TT-BTC Điều 9, Điều 42, Điều 61.',
  },
  'Bảng tách chênh lệch đầu tư': {
    y: 'Trước khi loại trừ đầu tư, phải tách vốn chủ của công ty con tại ngày mua thành từng phần để biết loại trừ vào tài khoản nào.',
    n: [
      'Vốn chủ tại ngày mua gồm vốn góp, thặng dư, các quỹ, lợi nhuận chưa phân phối và chênh lệch đánh giá lại theo giá trị hợp lý.',
      'Số loại trừ được cố định tại ngày mua. Biến động vốn chủ sau ngày mua không làm thay đổi số loại trừ ban đầu.',
      'Khi công ty con chuyển lợi nhuận sau ngày mua thành vốn góp (ví dụ chia cổ tức bằng cổ phiếu), phần vốn tăng đó không thuộc số loại trừ mà phải chuyển từ vốn góp sang vốn khác của chủ sở hữu (TT202 Điều 30 khoản 2 điểm c).',
    ],
    c: 'Thông tư 202/2014/TT-BTC Điều 14, Điều 19, Điều 20.',
  },
  'Make up và Revert': {
    y: 'Mỗi đơn vị ghi khoản đầu tư theo phân loại của riêng mình. Khi phân loại trên tập đoàn khác, phải bổ sung hoặc đảo số đơn vị đã ghi.',
    n: [
      'Make up: đơn vị ghi đầu tư khác theo giá gốc nhưng trên tập đoàn là liên kết. Chuyển 228 sang 222, rồi tính vốn chủ từ ngày tập đoàn có ảnh hưởng đáng kể.',
      'Revert: đơn vị đã ghi theo vốn chủ nhưng trên tập đoàn là công ty con hoặc đầu tư khác. Đảo hết phần vốn chủ để về giá gốc, rồi chuyển 222 sang 221 hoặc 228.',
      'Đơn vị còn ghi giá gốc thì không có gì để Revert, chỉ phân loại lại.',
      'Revert chỉ dùng khi hai cấp phân loại khác nhau ở cùng thời điểm. Liên kết thành công ty con do mua thêm thì không Revert mà đánh giá lại khoản cũ theo giá trị hợp lý (TT202 Điều 16 khoản 1 điểm b).',
      'Cùng là liên kết ở cả hai cấp: đơn vị đã ghi vốn chủ thì không điều chỉnh, còn ghi giá gốc thì vẫn phải tính vốn chủ (TT202 Điều 60 khoản 1).',
      'Phần các năm trước ghi qua 421 (BS), phần năm nay ghi qua Phần lãi trong công ty liên kết (PL, mã số 27). Năm đầu chưa có vế 421.',
      'Đơn vị nắm khoản đầu tư có cổ đông không kiểm soát thì Make up phải chia thêm phần của họ, Revert phải đảo lại phần đã chia.',
      'Revert về công ty con: nếu công ty con cấp trên đã hợp nhất đơn vị này thì phần của đơn vị nội bộ khác đang nằm trong NCI. Phải chuyển phần đó về mẹ, vì tỷ lệ của mẹ gồm cả trực tiếp và gián tiếp (TT202 Điều 46 khoản 1 điểm a).',
      'Revert phải trả lại cả cổ tức mà đơn vị đã trừ vào khoản đầu tư. Nếu là công ty con thì loại tiếp như cổ tức nội bộ.',
      'Revert về đầu tư khác: khoản đầu tư về giá gốc nên phải xét trích dự phòng tổn thất.',
      'Mọi điều chỉnh làm trên cấp hợp nhất, không sửa sổ của đơn vị, nên năm sau phải lập lại.',
    ],
    b: [
      'Make up, phân loại lại: Nợ 222 / Có 228',
      'Make up, lãi các năm trước: Nợ 222 / Có 421, Có 429',
      'Make up, lãi năm nay: Nợ 222 / Có Phần lãi trong công ty liên kết (PL, mã số 27)',
      'Make up, phần NCI trong lãi năm nay: Nợ LNST của cổ đông không kiểm soát (PL, mã số 62) / Có 429',
      'Revert khi đơn vị đã ghi tăng: Nợ 421, Nợ Phần lãi trong công ty liên kết (PL, mã số 27) / Có 222',
      'Revert, chuyển giá gốc: Nợ 221 hoặc 228 / Có 222',
      'Loại NCI trùng khi đơn vị được đầu tư có lãi: Nợ 429 / Có 421, Có LNST của cổ đông không kiểm soát (PL, mã số 62)',
      'Revert, trả lại cổ tức đã trừ: Nợ 222 / Có 421 (các năm trước), Có 515 (năm nay)',
      'Revert về đầu tư khác, trích dự phòng: Nợ 421 (các năm trước), Nợ 635 (năm nay) / Có 2292',
    ],
    c: 'VAS 07 đoạn 09; VAS 25 đoạn 12; Thông tư 202/2014/TT-BTC Điều 46, Điều 60 khoản 1, Điều 61 khoản 3, Điều 62, Điều 65, Điều 66.',
  },
  'Mua rẻ và mua nhiều lần': {
    y: 'Giá phí không phải lúc nào cũng cao hơn phần tài sản thuần mua được, và kiểm soát có thể đạt được sau nhiều lần mua.',
    n: [
      'Giá phí nhỏ hơn phần sở hữu trong giá trị hợp lý tài sản thuần thì không có lợi thế thương mại mà có lãi mua rẻ.',
      'Trước khi ghi lãi mua rẻ phải xem lại việc xác định giá trị hợp lý và giá phí. Phần chênh còn lại mới ghi ngay vào kết quả kinh doanh của kỳ mua.',
      'Khi đạt kiểm soát qua nhiều lần mua, phần đã nắm trước đó phải đánh giá lại theo giá trị hợp lý tại ngày đạt kiểm soát rồi mới tính lợi thế thương mại.',
      'Phần cũ là đầu tư khác ghi giá gốc: chênh lệch giữa giá trị hợp lý và giá gốc vào kết quả kinh doanh hợp nhất. Phần cũ là liên kết: chênh lệch giữa giá trị hợp lý và giá trị theo vốn chủ vào kết quả kinh doanh; chênh lệch giữa giá trị theo vốn chủ và giá gốc ghi thẳng vào các chỉ tiêu vốn chủ sở hữu.',
    ],
    c: 'VAS 11 đoạn 25, 55, 57, 58; Thông tư 202/2014/TT-BTC Điều 10 khoản 9, Điều 15 khoản 1, Điều 16.',
  },
  'Vốn công ty con biến động': {
    y: 'Có những giao dịch làm thay đổi tỷ lệ của mẹ và cổ đông không kiểm soát mà không làm mất kiểm soát. Đó là giao dịch giữa các chủ sở hữu.',
    n: [
      'Không tạo lợi thế thương mại mới, không ghi lãi, lỗ vào kết quả kinh doanh.',
      'Cách chung: tính phần của mẹ trong tài sản thuần trước và sau giao dịch. Chênh lệch so với số tiền mẹ góp thêm hoặc nhận về được ghi thẳng vào lợi nhuận chưa phân phối, đối ứng phần của cổ đông không kiểm soát.',
      'Các trường hợp: công ty con huy động thêm vốn, mua lại cổ phiếu quỹ, mẹ mua thêm hoặc bán bớt mà vẫn giữ quyền kiểm soát.',
    ],
    b: [
      'Phần của mẹ tăng nhiều hơn số góp: Nợ 429 / Có 421',
      'Phần của mẹ tăng ít hơn số góp, hoặc giảm: Nợ 421 / Có 429',
    ],
    c: 'Thông tư 202/2014/TT-BTC Điều 10 khoản 10, Điều 14 khoản 2, Điều 17, Điều 23, Điều 25, Điều 51, Điều 54.',
  },
  'Đổi trạng thái': {
    y: 'Khi tỷ lệ thay đổi làm một đơn vị chuyển loại (công ty con thành liên kết, liên kết thành đầu tư khác…), cách ghi trên hợp nhất đổi từ ngày chuyển.',
    n: [
      'Kết quả kinh doanh của đơn vị chỉ được hợp nhất đến ngày mất kiểm soát.',
      'Lãi, lỗ bán khoản đầu tư trên hợp nhất tính theo phần tài sản thuần đã bán và phần LTTM chưa phân bổ, khác với lãi trên báo cáo riêng tính theo giá gốc.',
      'Bán bớt mà vẫn kiểm soát: lãi, lỗ vào lợi nhuận chưa phân phối, LTTM giảm theo tỷ lệ bán.',
      'Bán đến mức mất kiểm soát: lãi, lỗ vào kết quả kinh doanh, xóa hết LTTM còn lại.',
      'Công ty con thành liên kết: phần còn lại ghi theo vốn chủ, tính cả thay đổi từ ngày kiểm soát.',
      'Công ty con thành đầu tư khác: phần còn lại ghi theo giá gốc (TT202 Điều 52 khoản 2).',
      'Liên kết thành đầu tư khác: phần còn lại ghi theo giá trị hợp lý, chênh lệch vào kết quả kinh doanh (TT202 Điều 63).',
    ],
    c: 'VAS 25 đoạn 20; VAS 07 đoạn 11; Thông tư 202/2014/TT-BTC Điều 10 khoản 6, 12; Điều 48 đến Điều 53; Điều 63.',
  },
  'Chuyển giao trong tập đoàn': {
    y: 'Chuyển một công ty con từ đơn vị này sang đơn vị khác trong cùng tập đoàn là giao dịch dưới sự kiểm soát chung, không phải thoái vốn.',
    n: [
      'Số hợp nhất về bản chất không đổi, lợi thế thương mại ban đầu giữ nguyên.',
      'Loại lãi, lỗ mà bên bán đã ghi trên báo cáo riêng.',
      'Tính lại phần chia giữa công ty mẹ và cổ đông không kiểm soát theo cơ cấu sở hữu mới.',
    ],
    c: 'Thông tư 202/2014/TT-BTC Điều 48, Điều 55, Điều 56.',
  },
  'Sáp nhập công ty con': {
    y: 'Khi công ty mẹ nhận sáp nhập công ty con, cách ghi tùy giao dịch có phải là hợp nhất kinh doanh và có dưới sự kiểm soát chung hay không.',
    n: [
      'Là hoạt động kinh doanh và dưới kiểm soát chung: ghi tài sản, nợ theo giá trị ghi sổ của bên bị sáp nhập; chênh lệch với giá phí không tạo lợi thế thương mại.',
      'Là hoạt động kinh doanh nhưng không dưới kiểm soát chung: áp dụng phương pháp mua theo VAS 11 (đoạn 36).',
      'Không phải hoạt động kinh doanh: ghi như mua một nhóm tài sản.',
    ],
    c: 'Thông tư 99/2025/TT-BTC Điều 23 khoản 1 (điểm a2, a4, a5, a6); VAS 11 đoạn 36.',
  },
  'Thu chi khác chỉ tiêu': {
    y: 'Giao dịch nội bộ không phải lúc nào bên bán ghi doanh thu và bên mua ghi giá vốn. Loại trừ phải theo đúng chỉ tiêu mỗi bên đã ghi.',
    n: [
      'Bên bán có thể ghi doanh thu hoặc thu nhập khác; bên mua có thể ghi chi phí bán hàng, quản lý, chi phí khác hoặc đưa vào tài sản.',
      'Bút toán mẫu TT202 Điều 26 ghi Nợ doanh thu, Có giá vốn; giao dịch bên mua ghi vào chỉ tiêu khác thì phải loại đúng chỉ tiêu đó (TT202 Điều 32 khoản 3).',
      'Phần bên mua đã đưa vào tài sản thì lãi trong đó là lãi chưa thực hiện.',
    ],
    c: 'Thông tư 202/2014/TT-BTC Điều 32 khoản 3.',
  },
  'Dự phòng nội bộ': {
    y: 'Công nợ và đầu tư nội bộ đã bị loại trừ thì khoản dự phòng trích cho chúng cũng phải hoàn nhập trên hợp nhất.',
    n: [
      'Hoàn dự phòng phải thu nội bộ, dự phòng đầu tư vào công ty con và dự phòng liên quan đến giao dịch nội bộ khác.',
      'Dự phòng đã được trừ khi tính thuế: hoàn thì ghi thuế thu nhập hoãn lại phải trả. Không được trừ khi tính thuế: không ghi thuế hoãn lại.',
      'Năm sau, phần đã hoàn ở năm trước được ghi lại qua lợi nhuận chưa phân phối đầu kỳ.',
    ],
    b: [
      'Hoàn dự phòng phải thu nội bộ: Nợ 2293 / Có 642',
      'Hoàn dự phòng đầu tư vào công ty con: Nợ 2292 / Có 635',
      'Thuế hoãn lại phải trả: Nợ 821 / Có 347',
    ],
    c: 'VAS 17 đoạn 16; Thông tư 202/2014/TT-BTC Điều 34 đến Điều 41.',
  },
  'Hàng thành TSCĐ, góp vốn, dự phòng hàng': {
    y: 'Với tập đoàn, lãi từ bán tài sản nội bộ chỉ được thực hiện dần qua khấu hao hoặc khi tài sản được bán ra ngoài.',
    n: [
      'Hàng bên bán xuất ra mà bên mua dùng làm TSCĐ: loại doanh thu, giá vốn, và loại phần lãi khỏi nguyên giá.',
      'Bán TSCĐ nội bộ có lãi: loại lãi, giảm khấu hao, ghi tài sản thuế hoãn lại. Bán lỗ mà thu hồi được: loại lỗ, tăng khấu hao, ghi thuế hoãn lại phải trả (TT202 Điều 27).',
      'Khấu hao trên phần lãi đã loại cũng phải giảm: lãi được thực hiện dần theo thời gian khấu hao.',
      'Góp vốn bằng tài sản vào công ty con: lãi đánh giá lại là lãi nội bộ, phải loại.',
      'Dự phòng giảm giá hàng mua nội bộ chỉ giữ phần giá trị thuần thấp hơn giá gốc của tập đoàn (TT202 Điều 38, 39).',
      'Mỗi điều chỉnh làm lệch lợi nhuận kế toán với lợi nhuận tính thuế thì ghi thuế hoãn lại.',
    ],
    b: [
      'Hàng thành TSCĐ: Nợ 511 / Có 632, Có 211 (phần lãi)',
      'Giảm khấu hao phần lãi: Nợ 214 / Có 642',
    ],
    c: 'Thông tư 202/2014/TT-BTC Điều 26 đến Điều 29, Điều 38, Điều 39.',
  },
  'Ngân hàng thành viên': {
    y: 'Khi một ngân hàng là thành viên tập đoàn, tiền gửi, khoản vay và lãi giữa ngân hàng với các đơn vị khác là nội bộ, nhưng phải xét từng khế ước.',
    n: [
      'Tiền gửi của đơn vị tại ngân hàng thành viên, khoản ngân hàng cho đơn vị vay, lãi trong kỳ và lãi dự thu, dự trả đều phải loại trừ (TT202 Điều 31, Điều 32).',
      'Thu lãi cho vay là doanh thu của ngân hàng, chi trả lãi tiền gửi là giá vốn, nên bút toán loại lãi đối ứng 511 và 632 (WP 24400.T03, bút toán E20, E21).',
    ],
    c: 'Thông tư 202/2014/TT-BTC Điều 10 khoản 11, Điều 31, Điều 32.',
  },
  'Công trình và tài sản nội bộ': {
    y: 'Nhà thầu nội bộ xây công trình cho đơn vị khác trong tập đoàn thì với tập đoàn đây là tự xây dựng tài sản, không phải bán hàng.',
    n: [
      'Loại doanh thu và giá vốn của nhà thầu.',
      'Lãi của nhà thầu nằm trong giá trị công trình là lãi chưa thực hiện: công trình đang làm thì loại khỏi xây dựng cơ bản dở dang, đã hoàn thành thì loại khỏi nguyên giá và giảm khấu hao.',
      'Nhà thầu lỗ: giữ khoản lỗ, chỉ loại khi chắc chắn thu hồi được (TT202 Điều 28 khoản 1).',
    ],
    b: [
      'Loại doanh thu và lãi: Nợ 511 / Có 632, Có 241',
    ],
    c: 'Thông tư 202/2014/TT-BTC Điều 28, Điều 32; VAS 05 đoạn 12.',
  },
  'Chuyển đổi ngoại tệ': {
    y: 'Công ty con lập báo cáo bằng ngoại tệ phải chuyển đổi sang đồng tiền báo cáo của tập đoàn trước khi cộng ngang.',
    n: [
      'Tài sản và nợ phải trả dùng tỷ giá mua bán chuyển khoản trung bình cuối kỳ.',
      'Doanh thu, chi phí dùng tỷ giá thực tế; được dùng tỷ giá bình quân kỳ nếu chênh lệch không vượt biên độ tỷ giá giao ngay của NHNN (TT202 Điều 58, TT43/2026 sửa).',
      'Tài sản thuần mẹ nắm giữ tại ngày mua dùng tỷ giá ghi sổ tại ngày mua (TT202 Điều 58).',
      'Phần lệch do dùng các tỷ giá khác nhau là chênh lệch quy đổi, nằm trong vốn chủ. Phần của cổ đông không kiểm soát được chia theo tỷ lệ của họ.',
      'Cổ tức đã trả dùng tỷ giá ngày trả. Khi thanh lý công ty con, chênh lệch lũy kế phần của mẹ chuyển vào doanh thu hoặc chi phí tài chính (TT202 Điều 58, 59).',
    ],
    c: 'VAS 10 đoạn 24, 27, 30; Thông tư 202/2014/TT-BTC Điều 10 khoản 15, Điều 57 đến Điều 59; Thông tư 43/2026/TT-BTC Điều 1 khoản 10, Điều 2 khoản 1.',
  },
  'Chuẩn hóa số liệu': {
    y: 'Trước khi cộng ngang, số liệu của mọi đơn vị phải cùng mẫu và cùng chính sách kế toán với công ty mẹ.',
    n: [
      'Ánh xạ số liệu của đơn vị dùng mẫu riêng (như ngân hàng) sang tài khoản, chỉ tiêu tương ứng của mẫu chung (TT202 Điều 10 khoản 3, 4).',
      'Đơn vị dùng chính sách khác thì điều chỉnh về chính sách của mẹ, tách phần thuộc các năm trước và năm nay.',
      'Kiểm tra số gửi lên khớp với báo cáo đã kiểm toán và đã cập nhật bản mới nhất.',
      'Khác kỳ kế toán thì lập thêm báo cáo cùng kỳ; không được thì lệch không quá 3 tháng và điều chỉnh các giao dịch trọng yếu trong khoảng lệch.',
      'Không đưa được về chính sách chung thì thuyết minh khoản mục nào theo chính sách khác (TT202 Điều 10 khoản 4 điểm b).',
    ],
    c: 'VAS 25 đoạn 16, 18, 19; Thông tư 202/2014/TT-BTC Điều 10 khoản 3, 4, 5.',
  },
  'Khép sổ': {
    y: 'Ghi xong bút toán chưa phải là xong. Trước khi phát hành, phải chứng minh số cuối: vốn chủ đầu kỳ cộng lãi trừ cổ tức ra đúng số cuối kỳ.',
    n: [
      'Lập bảng biến động vốn chủ: đầu kỳ + lãi − cổ tức ± biến động khác = cuối kỳ, cho cả phần của mẹ và phần cổ đông không kiểm soát.',
      'Đối chiếu thuế, bên liên quan và các chênh lệch còn lại, ghi nguyên nhân từng khoản.',
      'Kiểm tra sau loại trừ: đầu tư vào công ty con, vay và công nợ trong tập đoàn phải bằng 0 (TT202 Điều 14, 31, 32).',
      'Lập Bảng tổng hợp bút toán điều chỉnh và Bảng tổng hợp các chỉ tiêu hợp nhất, rồi kết chuyển tổng ảnh hưởng tới KQKD sang lợi nhuận chưa phân phối (TT202 Điều 12, 33).',
    ],
    c: 'Thông tư 202/2014/TT-BTC Điều 11 khoản 6, Điều 21, Điều 33.',
  },
  'Thuyết minh và bên liên quan': {
    y: 'Thuyết minh hợp nhất cho biết những điều con số không tự nói được, trong đó có giao dịch với bên liên quan.',
    n: [
      'Giao dịch với công ty con đã bị loại trừ nên không cần thuyết minh là giao dịch với bên liên quan.',
      'Giao dịch với liên doanh, liên kết không bị loại nên vẫn phải trình bày.',
      'Bên liên quan theo VAS 26 đoạn 03 gồm công ty mẹ, con, các con cùng tập đoàn, liên kết, cá nhân có quyền biểu quyết gây ảnh hưởng đáng kể và người thân, người quản lý chủ chốt và người thân, doanh nghiệp do các cá nhân này kiểm soát hoặc có ảnh hưởng đáng kể. Bên cấp vốn, khách hàng, nhà cung cấp lớn không phải bên liên quan nếu chỉ có quan hệ thông thường (đoạn 06).',
      'Đổi trạng thái trong năm thì chỉ trình bày giao dịch trong giai đoạn còn là bên liên quan.',
    ],
    c: 'VAS 25 đoạn 28; VAS 26 (đoạn 03, 04, 06, 20, 22, 23, 25); Thông tư 202/2014/TT-BTC Điều 10 khoản 16.',
  },
  'Thay đổi theo TT99': {
    y: 'Thông tư 99/2025/TT-BTC thay Thông tư 200/2014/TT-BTC từ năm tài chính bắt đầu ngày 01/01/2026, nên tên và mã một số tài khoản, chỉ tiêu thay đổi.',
    n: [
      'Bộ số các bài là năm 2026, 2027 nên dùng tài khoản, tên và mã báo cáo theo TT99; số dư ngày mua 31/12/2025 lập theo TT200 được chuyển sang TT99 đầu năm 2026.',
      'TT99 không thay TT202: báo cáo hợp nhất vẫn làm theo pháp luật về báo cáo tài chính hợp nhất.',
      'Khi chuyển sang TT99, phải đổi mã chỉ tiêu và đối chiếu các tài khoản có thay đổi tên, nội dung.',
    ],
    c: 'Thông tư 99/2025/TT-BTC Điều 29, Điều 31 khoản 1; Thông tư 200/2014/TT-BTC; Thông tư 202/2014/TT-BTC.',
  },
  'Hợp nhất mở rộng': {
    y: 'Bài này gom các tình huống của phần nâng cao vào một bảng hợp nhất, để thấy chúng tác động cùng lúc.',
    n: [
      'Vẫn đi theo thứ tự: chuẩn hóa, cộng ngang, loại trừ đầu tư, loại giao dịch nội bộ, tách cổ đông không kiểm soát, ghi liên kết.',
      'Mỗi bút toán có thể bật, tắt để thấy ảnh hưởng của nó tới số hợp nhất.',
      'Mỗi nhóm bút toán ứng với một bài nâng cao; dòng kiểm tra lệch cho biết nhóm nào còn thiếu.',
    ],
    c: 'Thông tư 202/2014/TT-BTC Điều 11.',
  },
  'Từ cộng ngang đến hợp nhất': {
    y: 'Bài tổng hợp đi hết một vòng từ số cộng ngang tới báo cáo hợp nhất trên một bộ số nhỏ.',
    n: [
      'Lợi nhuận hợp nhất = tổng lợi nhuận các đơn vị ± các điều chỉnh hợp nhất.',
      'Lợi nhuận của chủ sở hữu công ty mẹ = lợi nhuận hợp nhất − phần của cổ đông không kiểm soát.',
      'Mỗi con số trên báo cáo hợp nhất phải truy được về số cộng ngang và các bút toán.',
    ],
    c: 'Thông tư 202/2014/TT-BTC Điều 11, Điều 21 khoản 3, Điều 33.',
  },
  'Bắt lỗi bảng hợp nhất': {
    y: 'Khi bảng hợp nhất không cân hoặc số lạ, phải đi từ triệu chứng tới nguyên nhân theo một thứ tự cố định.',
    n: [
      'Kiểm tra từng bút toán có cân Nợ, Có không.',
      'Kiểm tra các tài khoản nội bộ đã về 0 chưa.',
      'Kiểm tra số đầu kỳ đã khớp số cuối kỳ năm trước chưa.',
      'Kiểm tra biến động vốn chủ và phần của cổ đông không kiểm soát.',
    ],
    c: 'Thông tư 202/2014/TT-BTC Điều 11 khoản 6, Điều 12, Điều 21.',
  },
};
// v52 2026-12-03 (Ngo Ba Hung): them 6 muc cuoi (Phu luc 3 TT202). Khong de chu thich trong LY_THUYET vi build.py doc bang ast.literal_eval
// Sua boi Ngo Ba Hung - Ngay: 2026-11-16 (v46): khung ly thuyet gap duoc, giu trang thai khi chuyen bai
let ltMo = true;
// Sua boi Ngo Ba Hung - Ngay: 2026-11-17 (v49): nhan chu trong ly thuyet theo mau cau
// Thuat ngu dau cau ("X: ...", "X là ...", "X gồm ...", "X = ...") thi nghieng + gach chan; chi lay cum ngan de tranh nhan ca menh de
const nhanTN = s => {
  const m = s.match(/^([^.:;,()=]+?)(: | = | là | gồm )/);
  const toiDa = m && (m[2] === ': ' ? 8 : 5);
  if (!m || m[1].split(' ').length > toiDa || / chỉ$/.test(m[1])) return s; // "Phan tram chi la...": khong phai thuat ngu
  return `<em class="tn">${m[1]}</em>${s.slice(m[1].length)}`;
};
// But toan khung: nhan phan ten but toan truoc dau ":" va chu No/Co
const nhanBT = s => s.replace(/^([^:]+):/, '<em>$1</em>:').replace(/(^|\s)(Nợ|Có)(?=\s)/g, '$1<em>$2</em>');
//--- Ket thuc sua Ngo Ba Hung 2026-11-17 (v49) ---*
// v126 (Ngo Ba Hung 2026-12-21): ghi chu dai co bang trong khung ly thuyet, de ngoai LY_THUYET vi build.py doc LY_THUYET bang ast.literal_eval
const GHI_CHU_LT = {
  'Cổ tức nội bộ': () => `<h3>Quyết định chia cổ tức trước hay sau ngày kết thúc kỳ kế toán</h3>
    <p>Mốc để ghi sổ là ngày phát sinh quyền và nghĩa vụ, không phải ngày trả tiền:</p>
    <ul>
      <li><b>Công ty con ghi nợ phải trả (332):</b> từ ngày không còn quyền từ chối chi trả, theo pháp luật chứng khoán, Luật doanh nghiệp và điều lệ (TT99 Phụ lục II, tài khoản 332 mục 1b).</li>
      <li><b>Công ty mẹ ghi phải thu (138):</b> từ ngày được quyền nhận. Đơn vị đã đăng ký, lưu ký tập trung thì đó là ngày đăng ký cuối cùng (TT99 Phụ lục II, nguyên tắc kế toán các khoản đầu tư vào đơn vị khác, khoản 5).</li>
    </ul>
    <p><b>Ví dụ:</b> kỳ kế toán kết thúc ngày 31/12/N. Công ty con chia cổ tức 100 từ lợi nhuận năm N, Đại An nắm 70%, cổ đông ngoài nắm 30%.</p>
    ${table(['Phát sinh quyền, nghĩa vụ', 'Sổ từng bên', 'BCTC hợp nhất năm N'], [
      ['Đến 31/12/N, chưa trả tiền', 'Con: Nợ 421 / Có 332: 100. Mẹ: Nợ 138 / Có 515: 70', 'Loại cổ tức: Nợ 515: 70, Nợ 429: 30 / Có 421: 100. Loại công nợ: Nợ 332 / Có 138: 70. Còn lại 332 là 30, phải trả cổ đông ngoài'],
      ['Đến 31/12/N, đã trả tiền', 'Như trên, 332 và 138 đã hết số dư', 'Chỉ loại cổ tức như trên, không còn công nợ để loại'],
      ['Sau 31/12/N, trước ngày phát hành BCTC', 'Năm N không bên nào ghi. Con thuyết minh số cổ tức đã công bố', 'Không có bút toán. 421 và NCI cuối năm N chưa trừ cổ tức này. Bút toán lập trong năm N+1'],
      ['Sau ngày phát hành BCTC', 'Ghi vào năm N+1', 'Không ảnh hưởng năm N']])}
    <p>Căn cứ: VAS 23 đoạn 03, 10, 11; TT202 Điều 30 khoản 1, khoản 3 điểm a.</p>
    <ul>
      <li><b>Quyết định trước 31/12 nhưng ngày đăng ký cuối cùng sau 31/12:</b> tại 31/12 mẹ chưa có quyền nhận nên chưa ghi 138 và 515.</li>
      <li><b>Mẹ ghi sớm cổ tức công bố sau 31/12 vào năm N:</b> sai kỳ. Sửa trên số của mẹ trước khi hợp nhất: Nợ 515 / Có 138.</li>
      <li><b>332 của con khác 138 của mẹ:</b> đối chiếu ngày hai bên ghi nhận rồi mới loại trừ.</li>
      <li><b>Cổ tức cho giai đoạn trước ngày đầu tư:</b> mẹ ghi giảm khoản đầu tư (221), không ghi 515 (cùng khoản 5 nêu trên).</li>
      <li><b>Trích quỹ khen thưởng, phúc lợi:</b> làm khác cổ tức, xem Lý thuyết cơ bản của bài Vốn công ty con biến động.</li>
    </ul>`,
  'Vốn công ty con biến động': () => `<h3>Trích quỹ khen thưởng, phúc lợi trước hay sau ngày kết thúc kỳ kế toán</h3>
    ${table(['Tại 31/12/N, trên BCTC của công ty con', 'BCTC hợp nhất năm N', 'Căn cứ TT202'], [
      ['Đã trích theo điều lệ', 'Không trích thêm. Chỉ chuyển phần NCI phải chịu: Nợ 429 / Có 421', 'Điều 25 khoản 2, TT43/2026 sửa'],
      ['Chưa trích số phải trích theo điều lệ', 'Công ty mẹ phải ước tính số công ty con phải trích trong năm N: Nợ 421 phần của mẹ, Nợ 429 phần của NCI / Có 353', 'Điều 23 khoản 2; Điều 25 khoản 1']])}
    <ul>
      <li><b>Khác với cổ tức:</b> cổ tức công bố sau 31/12/N thì không ghi vào năm N (VAS 23 đoạn 10). Quỹ khen thưởng, phúc lợi phải trích theo điều lệ mà công ty con chưa trích thì vẫn phải ước tính vào năm N.</li>
      <li><b>Năm N+1, khi công ty con đã trích trên sổ:</b> làm theo dòng thứ nhất, không lập lại bút toán ước tính, nếu không quỹ bị ghi hai lần.</li>
      <li><b>Quỹ đầu tư phát triển (414):</b> không thuộc quy định ước tính này. Trích quỹ chỉ chuyển từ 421 sang 414, tổng vốn chủ của công ty con không đổi.</li>
    </ul>
    <p>Bút toán có số ở phần Quỹ khen thưởng, phúc lợi của bài.</p>`,
  'Phạm vi và tỷ lệ': () => `<h3>Khi không còn hoạt động liên tục: lập báo cáo thế nào</h3>
    <p><b>Khi nào bị coi là không hoạt động liên tục:</b> trong 12 tháng kể từ ngày kết thúc kỳ kế toán, doanh nghiệp dự kiến giải thể, phá sản, ngừng sản xuất kinh doanh hoặc thu hẹp đáng kể quy mô (TT99 Điều 24 khoản 1).</p>
    <p><b>Vẫn coi là hoạt động liên tục:</b> chuyển đổi loại hình; chia, tách, hợp nhất, sáp nhập; công ty con chuyển thành chi nhánh hoặc ngược lại (khoản 2).</p>
    <p>Xét riêng từng doanh nghiệp, nên có hai trường hợp:</p>
    ${table(['Báo cáo', 'Chỉ công ty con không hoạt động liên tục', 'Công ty mẹ không hoạt động liên tục'], [
      ['BCTC của công ty con', 'Lập theo mẫu DNKLT, tự đánh giá lại tài sản và nợ', 'Con nào còn hoạt động liên tục thì vẫn lập theo mẫu thường'],
      ['BCTC riêng của công ty mẹ', 'Vẫn theo mẫu thường. Xét dự phòng cho khoản đầu tư vào con', 'Lập theo mẫu DNKLT, đánh giá lại tài sản và nợ'],
      ['BCTC hợp nhất: có phải lập không', 'Có. Còn kiểm soát thì vẫn hợp nhất công ty con đó; dự kiến giải thể, phá sản trong 12 tháng không làm quyền kiểm soát thành tạm thời (TT202 Điều 10 khoản 1 điểm a)', 'Có. Không hoạt động liên tục không phải lý do miễn lập (TT202 Điều 5; TT99 Điều 24 khoản 3)'],
      ['BCTC hợp nhất: cơ sở lập', 'Hoạt động liên tục, vì công ty mẹ vẫn đáp ứng giả định này', 'Không hoạt động liên tục, theo nguyên tắc như một doanh nghiệp độc lập (TT202 Điều 10 khoản 3)'],
      ['LTTM', 'Chỉ xét tổn thất LTTM của con đó', 'Ghi hết LTTM chưa phân bổ của mọi công ty con vào 642 (TT99 Điều 24 khoản 8)'],
      ['Thuyết minh hợp nhất', 'Chính sách của con khác chính sách tập đoàn mà không đưa về được thì nêu rõ khoản mục nào (TT202 Điều 10 khoản 4 điểm b)', 'Trình bày theo mục V, chính sách khi không hoạt động liên tục (TT43/2026 Phụ lục I, mẫu B 09)']])}
    <ul>
      <li><b>Khi nào dừng hợp nhất công ty con:</b> từ ngày thực sự mất kiểm soát (TT202 Điều 10 khoản 6), ví dụ khi tòa án hoặc quản tài viên đã điều hành công ty con. Chỉ dự kiến giải thể thì chưa dừng.</li>
      <li><b>Trước khi cộng số của công ty con:</b> mẫu DNKLT gộp ngắn hạn với dài hạn, không có dòng dự phòng, nguyên giá, hao mòn. Hợp nhất cộng từng chỉ tiêu, nên phải lấy số chi tiết của con để đưa về mẫu của tập đoàn (TT202 Điều 10 khoản 4, 11).</li>
      <li><b>Cả mẹ và con cùng không hoạt động liên tục:</b> mỗi bên lập báo cáo của mình theo mẫu DNKLT, BCTC hợp nhất làm theo cột công ty mẹ.</li>
    </ul>
    <h3>Doanh nghiệp không hoạt động liên tục phải làm gì với báo cáo của mình</h3>
    ${table(['Việc', 'Cách làm', 'TT99 Điều 24'], [
      ['Bộ báo cáo', 'Vẫn lập đủ. B 01 và B 09-DNKLT có mẫu riêng; B 02 và B 03-DNKLT theo mẫu chung', 'Khoản 3'],
      ['Ngắn hạn, dài hạn', 'Chuyển tài sản và nợ dài hạn thành ngắn hạn', 'Khoản 4'],
      ['Hàng tồn kho', 'Số thấp hơn giữa giá gốc và giá trị thuần có thể thực hiện được', 'Khoản 6 điểm a'],
      ['TSCĐ, bất động sản đầu tư', 'Số thấp hơn giữa giá trị còn lại và giá trị có thể thu hồi', 'Khoản 6 điểm a'],
      ['Chứng khoán kinh doanh', 'Giá trị hợp lý', 'Khoản 6 điểm a'],
      ['Phải thu, đầu tư vào con, liên kết, đơn vị khác', 'Số thấp hơn giữa giá trị ghi sổ và giá trị có thể thu hồi', 'Khoản 6 điểm a'],
      ['Nợ phải trả', 'Theo số đã thỏa thuận bằng văn bản. Không có thỏa thuận thì so giá trị ghi sổ với số phải trả theo cách thanh toán, lấy số cao hơn', 'Khoản 6 điểm b'],
      ['Không phải đánh giá lại', 'Khoản mục được bên thứ ba cam kết, bảo lãnh thu hồi hoặc thanh toán theo giá trị sổ sách', 'Khoản 5'],
      ['Dự phòng, hao mòn', 'Ghi giảm thẳng vào giá trị ghi sổ, không dùng 229 và 214', 'Khoản 7'],
      ['Chênh lệch đánh giá lại, tỷ giá còn treo ở vốn chủ', 'Kết chuyển hết vào kết quả kinh doanh', 'Khoản 8'],
      ['Chi phí chờ phân bổ', 'Ghi hết phần còn lại vào chi phí', 'Khoản 8'],
      ['Số so sánh', 'Phân loại lại số kỳ trước, không làm được thì thuyết minh lý do', 'Khoản 9'],
      ['Thuyết minh', 'Khả năng thu hồi tài sản, trả nợ, trả vốn cho chủ sở hữu và thời gian thanh toán', 'Khoản 9']])}
    <p><b>Chỉ có nghi ngờ lớn, chưa kết luận là không hoạt động liên tục:</b> vẫn lập theo mẫu thường, nhưng phải thuyết minh yếu tố không chắc chắn (TT99 Điều 24 khoản 1; VAS 21 đoạn 15).</p>
    <p>Cách tính LTTM có số ở bài Đầu tư và LTTM.</p>`,
};
function lyThuyet() {
  const x = LY_THUYET[LESSONS[lesson].t];
  if (!x) return '';
  return `<details class="card ly-thuyet" ${ltMo ? 'open' : ''}><summary>Lý thuyết cơ bản</summary>
    <p class="lt-y">${x.y}</p>
    <h3>Nguyên tắc</h3><ul>${x.n.map(s => `<li>${nhanTN(s)}</li>`).join('')}</ul>
    ${x.b ? `<h3>Bút toán khung</h3>${GO()}<ul class="lt-bt">${x.b.map(s => `<li>${nhanBT(s)}</li>`).join('')}</ul>` : ''}
    ${GHI_CHU_LT[LESSONS[lesson].t] ? GHI_CHU_LT[LESSONS[lesson].t]() : ''}
    <p class="lt-c">Căn cứ: ${x.c}</p></details>`;
}
//--- Ket thuc sua Ngo Ba Hung 2026-11-16 (v46) ---*
