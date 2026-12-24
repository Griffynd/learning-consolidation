const YEARS = D.nam;
let year = 2026, lesson = 0, chot = false;
const off = new Set();
// v62 (Ngo Ba Hung 2026-12-03): hien du phan thap phan (toi da 6 chu so, chi bo nhieu do may tinh), truoc day lam tron 2 chu so
const so6 = n => Number(Number(n).toFixed(6));
// v74 (Ngo Ba Hung 2026-12-03): hien thi lam tron toi da 2 chu so thap phan; so luu va so tinh van giu du
const soVN = n => so6(n).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
// v108 (Ngo Ba Hung 2026-12-09): cau tra loi luu theo nam dang xem (khoa 'nam|id'), nam 2026 khong ke thua sang 2027
const kN = id => year + '|' + id;
const fmt = n => { const v = so6(n); if (!v) return '–'; const s = soVN(Math.abs(v)); return v < 0 ? `(${s})` : s; };
const pcVN = v => soVN(v * 100) + '%';
const accName = Object.fromEntries(D.tai_khoan.map(a => [a.ma, a.ten]));
const CONSOL = D.hop_nhat_dv;
const ASSOC = D.lien_ket_dv;
const idIn = (id, ids) => ids.some(x => id === x || id.startsWith(x + '.'));
const short = e => D.don_vi[e].split(' (')[0];
const lv = e => D.linh_vuc ? ` <small class="lv">${D.linh_vuc[e]}</small>` : '';
const entries = () => D.but_toan_hop_nhat[year];
const pick = ids => entries().filter(e => idIn(e.id, ids) && e.dong.some(l => l.no || l.co)); // v78: an but toan toan so 0

// Sua boi Ngo Ba Hung - Ngay: 2026-12-03 (v55): nhan WP bam de tai file WP mau trong thu muc wp/
const WP_FILE = { '00000': '00000 Danh muc WPs', 'RPT-001': 'RPT-001 Bang hop nhat tong', '23100': '23100 Tiền và tương đương tiền', '23300': '23300 Bù trừ công nợ nội bộ', '23400': '23400 Hàng tồn kho', '23700': '23700 Đầu tư, LTTM và NCI', '24400': '24400 Vay và ngân hàng thành viên', '25100': '25100 Vốn chủ sở hữu', '26010': '26010 Doanh thu, giá vốn, chi phí', '26300': '26300 Doanh thu và chi phí tài chính' }; // v91 (Ngo Ba Hung 2026-12-08): bo WP final, ten file khong ghi version
// v55b: bo WP ky 2026 nam o wp/2026/, ten file deu la V1
// v74 (Ngo Ba Hung 2026-12-03): WP hien toi da 2 chu so thap phan: ky 2027 V4 (00000, 24400 V5), ky 2026 V4
const wpUrl = (ma, nam = year) => encodeURI(nam === 2026 ? 'wp/2026/' + WP_FILE[ma.split('.')[0]] + '.xlsx' : 'wp/' + WP_FILE[ma.split('.')[0]] + '.xlsx');
// v56 (Ngo Ba Hung 2026-12-03): chi ro sheet trong file ung voi chi muc WP
const WP_SHEET = { '23700.T02': 'sheet "T02 Phan loai": phân loại khoản đầu tư (công ty con, liên kết, khác)', '23700.T03': 'sheet "T03 Cong ty con": loại khoản đầu tư, tính LTTM và NCI ngày mua', '23700.T04': 'sheet "T04 Lien ket": phương pháp vốn chủ cho công ty liên kết', '23700.T09': 'sheet "T09 NCI": lợi ích cổ đông không kiểm soát trong kỳ', '23300.T01': 'sheet "T01 Ma tran": ma trận đối chiếu công nợ nội bộ', '23400.T01': 'sheet "T01 Lai chua TH": lãi chưa thực hiện trong hàng tồn kho', '24400.T01': 'sheet "T01 Vay noi bo": đối chiếu vay, cho vay nội bộ', '24400.T03': 'sheet "T03 Ngan hang TV": tiền gửi, cho vay với ngân hàng thành viên', '25100': 'sheet "Control component" và "AJE": vốn chủ sở hữu', '26010': 'sheet "AJE": doanh thu, giá vốn nội bộ', '26300': 'sheet "AJE": doanh thu, chi phí tài chính nội bộ', '23100': 'sheet "Summary": tiền và tương đương tiền' };
const wpCho = ma => WP_SHEET[ma] || 'sheet "Summary" và "AJE"';
// v57 (Ngo Ba Hung 2026-12-03): bam ten WP mo xem sheet ngay tren web (du lieu wp/xem.json do tao-wp-xem.py sinh); nut ⬇ ben canh de tai file
const wpTag = (ma, bt = '') => `<button type="button" class="wp" data-xem="${ma}" data-bt="${bt}" title="Xem ${wpCho(ma)} ngay trên web">WP ${ma}</button><a class="wp-tai" href="${wpUrl(ma)}" download title="Tải file WP ${ma.split('.')[0]} (số kỳ ${year})" aria-label="Tải file WP ${ma}">⬇</a>`;
const wpData = {};
// v118 (Ngo Ba Hung 2026-12-14): them o = { tab, tk, nam } de nut Nguon so lieu mo dung sheet, to dam dung tai khoan, dung ky
async function xemWp(ma, bt, o = {}) {
  const nam = +o.nam || year, goc = ma.split('.')[0], url = nam === 2026 ? 'wp/2026/xem.json' : 'wp/xem.json';
  let dl = document.getElementById('wp-xem');
  if (!dl) { dl = document.createElement('dialog'); dl.id = 'wp-xem'; document.body.append(dl); dl.addEventListener('click', ev => { if (ev.target === dl || ev.target.closest('[data-dong]')) dl.close(); const tb = ev.target.closest('[data-tab]'); if (tb) veWp(dl, tb.dataset.tab); }); }
  boThuGon(); dl.innerHTML = '<p>Đang tải…</p>'; dl.showModal();
  try { wpData[url] = wpData[url] || await (await fetch(url)).json(); } catch { dl.innerHTML = '<p>Không tải được dữ liệu WP.</p><button type="button" class="btn" data-dong>Đóng</button>'; return; }
  const tep = wpData[url][goc], t = ma.split('.')[1];
  dl.ctx = { ma, goc, bt, tep, nam, tk: o.tk ? o.tk.split(',') : [] };
  veWp(dl, (o.tab && tep[o.tab] && o.tab) || (t && Object.keys(tep).find(k => k.startsWith(t + ' '))) || (bt ? 'AJE' : 'Summary'));
}
function veWp(dl, ten) {
  const { ma, goc, bt, tep, nam, tk: tkMo } = dl.ctx, fmt = v => v == null ? '' : typeof v === 'number' ? soVN(v) : String(v); // v62
  // v58 (Ngo Ba Hung 2026-12-03): to dam dung cho trong moi sheet: AJE theo so but toan; sheet T theo don vi nhac trong dien giai; Summary/Note theo tai khoan
  const laBt = r => bt && (String(r[0]) === bt || String(r[0]).split('.')[0] === bt);
  const aje = (tep.AJE || []).filter(laBt), dg = aje.map(r => r[2]).join(' '), tk = new Set(aje.map(r => String(r[3])));
  const sang = r => tkMo.length ? tkMo.includes(String(r[0])) || /^(BS|IS)$/.test(ten) && tkMo.includes(String(r[1])) : !bt ? false : /^AJE/.test(ten) ? laBt(r) : /^T\d/.test(ten) ? r.some(v => typeof v === 'string' && new RegExp('(^|[^\w.])' + bt + '(?![\w])').test(v)) || (typeof r[0] === 'string' && r[0].length > 1 && dg.includes(r[0])) : /^(Summary|Note for FS)$/.test(ten) && tk.has(String(r[0]));
  const rows = tep[ten] || [];
  dl.innerHTML = `<div class="wp-xem-dau"><strong>WP ${goc} · số kỳ ${nam}</strong><span><a class="btn ghost" href="${wpUrl(ma, nam)}" download>⬇ Tải file</a> ${nutThuGon()} <button type="button" class="btn" data-dong>Đóng</button></span></div>
  <div class="wp-tabs">${Object.keys(tep).map(k => `<button type="button" data-tab="${k}" aria-pressed="${k === ten}">${k}</button>`).join('')}</div>
  ${tkMo.length && rows.some(sang) ? `<p class="small">Dòng tô đậm: dòng có số đang xem nguồn.</p>` : ''}${bt ? `<p class="small">Dòng tô đậm: ${/^AJE/.test(ten) ? 'các dòng của bút toán ' + bt : /^T\d/.test(ten) ? 'đơn vị liên quan tới bút toán ' + bt : 'tài khoản mà bút toán ' + bt + ' ghi vào'}.</p>` : ''}
  <div class="wp-bang"><table>${rows.map((r, i) => `<tr${sang(r) ? ' class="sang"' : ''}>${r.map(v => { const c = i < 3 && !r.some(x => typeof x === 'number') ? 'th' : 'td'; return `<${c}${typeof v === 'number' ? ' class="so"' : ''}>${fmt(v)}</${c}>`; }).join('')}</tr>`).join('')}</table></div>`;
  if (bt && /^T\d/.test(ten) && !dl.querySelector('tr.sang')) { // v58: but toan tinh tren ca bang (vd phan bo LTTM, NCI) thi to moi dong so lieu
    dl.querySelectorAll('tr').forEach(tr => tr.querySelector('td.so') && tr.classList.add('sang'));
    const g = dl.querySelector('p.small'); if (g) g.textContent = `Dòng tô đậm: bút toán ${bt} tính trên cả các dòng số liệu của bảng này.`;
  }
  dl.querySelector('tr.sang')?.scrollIntoView({ block: 'center' });
}
// v56: khung tai file o dau bai, gom moi WP bai co, ghi sheet va but toan tuong ung
function wpDauBai(main) {
  const g = new Map();
  main.querySelectorAll('button.wp[data-xem]').forEach(a => {
    const ma = a.dataset.xem; if (!g.has(ma)) g.set(ma, new Set());
    const h = a.closest('.entry h3'); const id = h && h.textContent.match(/^(E\d+)/); if (id) g.get(ma).add(id[1]);
  });
  if (!g.size) return;
  const d = document.createElement('div'); d.className = 'card wp-dau';
  d.innerHTML = `<h3>📥 Hồ sơ làm việc mẫu của bài (số kỳ ${year})</h3><ul>${[...g].map(([ma, ids]) => `<li>${wpTag(ma, [...ids][0] || '')} → mở ${wpCho(ma)}${ids.size ? `; ứng với bút toán ${[...ids].join(', ')} bên dưới (tìm mã này ở sheet "AJE")` : ''}.</li>`).join('')}</ul>`;
  main.querySelector('.bai-dau').after(d);
}
//--- Ket thuc sua Ngo Ba Hung 2026-12-03 (v55) ---*
// v63 (Ngo Ba Hung 2026-12-03): lien ket hai chieu giua bai sau va bai truoc ma no dung lai.
// Khoa: bai sau > [bai truoc, noi dung dung lai]. Nut ca hai chieu chi mo khi bai truoc da hoc xong (da danh dau ✓ o nam bat ky).
const LK_BAI = {
  'Đầu tư và LTTM': [['Tập đoàn mẫu', 'phân loại con, liên kết và tỷ lệ sở hữu']],
  'Hàng tồn kho nội bộ': [['Cộng ngang', 'số cộng ngang trước khi loại trừ']],
  'Công nợ và vay nội bộ': [['Cộng ngang', 'số cộng ngang trước khi bù trừ']],
  'Ma trận công nợ': [['Công nợ và vay nội bộ', 'bù trừ công nợ E09, xử lý chênh lệch E09a']],
  'Cổ tức nội bộ': [['Đầu tư và LTTM', 'tỷ lệ sở hữu và NCI của từng công ty con']],
  'Cổ đông không kiểm soát': [['Đầu tư và LTTM', 'NCI tại ngày mua (E02, E03)'], ['Hàng tồn kho nội bộ', 'lãi chưa thực hiện bên bán (E07) làm giảm NCI'], ['Cổ tức nội bộ', 'cổ tức trả NCI (E13, E14)']],
  'Công ty liên kết': [['Tập đoàn mẫu', 'phân loại liên kết theo biểu quyết gộp']],
  'Thực hành bảng hợp nhất': [['Đầu tư và LTTM', 'bút toán E00 đến E04'], ['Hàng tồn kho nội bộ', 'bút toán E05 đến E08'], ['Công nợ và vay nội bộ', 'bút toán E09 đến E11, E18 đến E21'], ['Cổ tức nội bộ', 'bút toán E12 đến E14'], ['Cổ đông không kiểm soát', 'bút toán E15'], ['Công ty liên kết', 'bút toán E16, E17']],
  'Báo cáo hợp nhất': [['Thực hành bảng hợp nhất', 'số cột hợp nhất']],
  'Phạm vi và tỷ lệ': [['Tập đoàn mẫu', 'cơ cấu sở hữu của tập đoàn']],
  'Tính tỷ lệ và phân loại lại': [['Phạm vi và tỷ lệ', 'tỷ lệ biểu quyết và tỷ lệ lợi ích']],
  'Bảng tách chênh lệch đầu tư': [['Đầu tư và LTTM', 'bút toán loại trừ đầu tư tại ngày mua']],
  'Make up và Revert': [['Tính tỷ lệ và phân loại lại', 'phân loại trên tập đoàn'], ['Công ty liên kết', 'phương pháp vốn chủ']],
  'Mua rẻ và mua nhiều lần': [['Đầu tư và LTTM', 'cách tính LTTM'], ['Công ty liên kết', 'giá trị theo vốn chủ của phần đã nắm']],
  'Vốn công ty con biến động': [['Cổ đông không kiểm soát', 'phần tài sản thuần của NCI']],
  'Đổi trạng thái': [['Đầu tư và LTTM', 'loại trừ đầu tư khi còn là con'], ['Công ty liên kết', 'phương pháp vốn chủ cho phần còn giữ']],
  'Chuyển giao trong tập đoàn': [['Cổ đông không kiểm soát', 'chia lại phần của mẹ và NCI']],
  'Sáp nhập công ty con': [['Đầu tư và LTTM', 'giá phí và tài sản thuần']],
  'Thu chi khác chỉ tiêu': [['Hàng tồn kho nội bộ', 'loại doanh thu, giá vốn nội bộ (E05)']],
  'Dự phòng nội bộ': [['Công nợ và vay nội bộ', 'công nợ nội bộ đã bù trừ']],
  'Hàng thành TSCĐ, góp vốn, dự phòng hàng': [['Hàng tồn kho nội bộ', 'lãi chưa thực hiện và thuế hoãn lại (E07, E08)']],
  'Ngân hàng thành viên': [['Công nợ và vay nội bộ', 'tiền gửi, cho vay ngân hàng thành viên (E18 đến E21)']],
  'Công trình và tài sản nội bộ': [['Hàng thành TSCĐ, góp vốn, dự phòng hàng', 'lãi nội bộ trong tài sản']],
  'Khép sổ': [['Thực hành bảng hợp nhất', 'bảng hợp nhất đã lập']],
  'Thuyết minh và bên liên quan': [['Báo cáo hợp nhất', 'số trình bày trên báo cáo']],
  'Từ cộng ngang đến hợp nhất': [['Cộng ngang', 'bảng cộng ngang'], ['Thực hành bảng hợp nhất', 'các bút toán hợp nhất']],
  'Bắt lỗi bảng hợp nhất': [['Thực hành bảng hợp nhất', 'các bút toán hợp nhất']],
  'Giá trị hợp lý khác ghi sổ': [['Đầu tư và LTTM', 'loại trừ đầu tư, LTTM'], ['Cổ đông không kiểm soát', 'NCI trong lợi nhuận']],
  'Cổ tức trước ngày mua': [['Cổ tức nội bộ', 'loại cổ tức từ lợi nhuận sau ngày mua'], ['Giá trị hợp lý khác ghi sổ', 'cùng ví dụ A mua B']],
  'Bán TSCĐ cũ trong nội bộ': [['Hàng thành TSCĐ, góp vốn, dự phòng hàng', 'lãi nội bộ thực hiện dần qua khấu hao']],
  'Giao dịch với liên kết': [['Công ty liên kết', 'phương pháp vốn chủ'], ['Hàng tồn kho nội bộ', 'lãi chưa thực hiện']],
  'Cổ phiếu quỹ ở con và liên kết': [['Vốn công ty con biến động', 'con mua cổ phiếu quỹ'], ['Mua rẻ và mua nhiều lần', 'đánh giá lại phần đã nắm khi đạt kiểm soát']],
  'Cổ phiếu ưu đãi và NCI': [['Cổ đông không kiểm soát', 'tính NCI'], ['Cổ tức nội bộ', 'loại cổ tức nội bộ']],
  'Công ty con cấp 2': [['Đầu tư và LTTM', 'loại trừ đầu tư, LTTM'], ['Cổ đông không kiểm soát', 'NCI trực tiếp và gián tiếp']],
};
const idxBai = t => LESSONS.findIndex(l => l.t === t);
// v66 (Ngo Ba Hung 2026-12-03): hoan thanh = da mo bai va tra loi dung het cau trac nghiem (bai 1: phan loai dung het); truoc day chi can mo bai la tinh xong
// v71 (Ngo Ba Hung 2026-12-03): bai co but toan vao BCTC hop nhat final; bai Ma tran cong no nam trong phan co ban nhung dung so rieng
const BAI_FINAL = i => i <= basicEnd() && LESSONS[i].t !== 'Ma trận công nợ';
const xongBai = i => {
  if (!i) return pl1Done();
  if (!YEARS.some(y => seen.has(seenKey(i, y)))) return false;
  const coBan = i <= LESSONS.findIndex(l => l.t === BASIC_LAST);
  return (MCQ[LESSONS[i].t] || []).every((q, k) => (coBan && /2027/.test(q.q) && year !== 2027) || (coBan ? mcqAns[kN(i + '-' + k)] === q.c : YEARS.some(y => mcqAns[y + '|' + i + '-' + k] === q.c)));
};
function lkDauBai(main) {
  const t = LESSONS[lesson].t, nut = (i, ve, moTa) => {
    const mo = laAdmin() || xongBai(ve) && xongBai(i); // v65/v66 (Ngo Ba Hung 2026-12-03): ca hai bai phai hoan thanh
    const can = xongBai(ve) ? i : ve;
    return `<li><button type="button" class="lk-bai" data-lk="${i}" ${mo ? '' : `aria-disabled="true" title="Hoàn thành bài ${can + 1} ${LESSONS[can].t} (học bài và trả lời đúng hết câu trắc nghiệm) để mở liên kết"`}>${mo ? '' : '🔒 '}Bài ${i + 1}. ${LESSONS[i].t}</button> <span class="small">${moTa}</span></li>`;
  };
  const truoc = (LK_BAI[t] || []).map(([b, m]) => [idxBai(b), m]).filter(([i]) => i >= 0 && i < lesson);
  const sau = Object.entries(LK_BAI).flatMap(([s2, ds]) => ds.filter(([b]) => b === t).map(([, m]) => [idxBai(s2), m])).filter(([i]) => i > lesson);
  if (!truoc.length && !sau.length) return;
  const d = document.createElement('div'); d.className = 'card lk-dau';
  d.innerHTML = `<h3>🔗 Liên kết với bài khác</h3>${truoc.length ? `<p><b>Bài này dùng lại:</b></p><ul>${truoc.map(([i, m]) => nut(i, i, m)).join('')}</ul>` : ''}${sau.length ? `<p><b>Được dùng lại ở:</b></p><ul>${sau.map(([i, m]) => nut(i, lesson, m)).join('')}</ul>` : ''}<p class="small lk-tb" role="status"></p>`;
  (main.querySelector('.wp-dau') || main.querySelector('.bai-dau')).after(d);
}
// v59 (Ngo Ba Hung 2026-12-03): loi dan dat vi sao co but toan (src/dan-dat.json, bien DD), hien ngay trong bai
// v117 (Ngo Ba Hung 2026-12-14): doan viet lien tach thanh danh sach: co "Buoc N:" thi tach theo buoc, khong thi moi cau mot dong
const tachCau = t => t.split(/(?<=\.\)?)\s+(?=[A-ZĐÀ-Ỹ0-9])/).filter(Boolean);
const dsCau = (t, cls = 'ds-cau') => { const c = tachCau(t); return c.length < 2 ? `<p>${t}</p>` : `<ul class="${cls}">${c.map(x => `<li>${x}</li>`).join('')}</ul>`; };
const dsBuoc = t => {
  const b = /Bước \d+:/.test(t) ? t.split(/Bước \d+:\s*/).filter(x => x.trim()) : tachCau(t), hoa = x => x[0].toUpperCase() + x.slice(1);
  return b.length < 2 ? `<p>${t}</p>` : `<ol class="ds-buoc">${b.map(x => `<li>${hoa(x.trim())}</li>`).join('')}</ol>`;
};
// v130 (Ngo Ba Hung 2026-12-22): moi but toan ghi ro "Ghi o" (bang hop nhat, so rieng, bao cao cua con) va "Sua so cua" (don vi dang ghi so do)
const HN = 'Bảng hợp nhất. Sổ của công ty mẹ và công ty con giữ nguyên.';
const GO = (sua = '', noi = HN) => `<div class="ghi-o"><p><b>Ghi ở:</b> ${noi}</p>${sua ? `<p><b>Sửa số của:</b> ${sua}</p>` : ''}</div>`;
const KHONG_DV = 'không đơn vị nào.';
// but toan cua bo so mau: tra theo so hieu
function noiGhiE(id) {
  const [a, x] = id.split('.'), giu = e => D.so_huu[e].ben_giu.map(b => short(b.dv)).join(' và ');
  const dt = { E01: 'A', E02: 'B', E03: x || 'C' }[a], ct = { E12: 'A', E13: 'B', E14: x || 'C' }[a], lk = /^E1[67]a?$/.test(a) && (x || 'D');
  if (dt) return `${D.so_du_ngay_mua[dt]['421'] ? '411, 421' : '411'} của ${short(dt)}; 221 của ${giu(dt)}.${dt === 'A' ? '' : ' LTTM và NCI chỉ có trên hợp nhất.'}`;
  if (ct) return `515 của ${giu(ct)} (bên nhận); 421 của ${short(ct)} (bên chia).${ct === 'A' ? '' : ' NCI chỉ có trên hợp nhất.'}`;
  if (lk) return a === 'E17' ? `515 và 222 của ${giu(lk)}. Sổ ${short(lk)} không bị sửa.` : `222 của ${giu(lk)}, đang ghi theo giá gốc. Sổ ${short(lk)} không bị sửa.`;
  return {
    E00: { KF: '221, 228 của Phú Gia.', PJ: '222, 228 của Lộc Phát.', QM: '222, 228 của Đại An.', QC: '222, 228 của Đông Hải.' }[x],
    E04: KHONG_DV + ' LTTM chỉ có trên hợp nhất.', E04a: KHONG_DV + ' LTTM chỉ có trên hợp nhất.',
    E05: '511 và giá vốn của Cát Tường (bên bán); giá vốn của Đại An (bên mua).',
    E06a: '632 của Đại An (bên mua, đã bán hàng ra ngoài). Phần lãi này thuộc Cát Tường (bên bán), nên NCI của Cát Tường được hưởng theo tỷ lệ.',
    E06b: KHONG_DV + ' Thuế hoãn lại này chỉ có trên hợp nhất.',
    E07: '156 của Đại An (bên mua, đang giữ hàng). Lãi bị loại thuộc Cát Tường (bên bán), nên NCI của Cát Tường chịu theo tỷ lệ.',
    E08: KHONG_DV + ' Thuế hoãn lại này chỉ có trên hợp nhất.',
    E09a: '131 của Cát Tường. Hai bên đều ghi đúng sổ của mình, chỉ khác ngày.',
    E09: '331, 338 của Đại An; 131, 138 của Cát Tường.',
    E10: '341NB của Cát Tường; 1283NB của Đại An.', E11: '515 của Đại An; 635 của Cát Tường.',
    E15: KHONG_DV + ' Chỉ tách lãi hợp nhất cho NCI.', E15a: KHONG_DV + ' Chỉ tách lợi nhuận hợp nhất cho NCI.',
    E18: '311TG của Ngọc Ánh; 1121TV của Đại An.', E19: '341TV của Gia Hưng; 1283KH của Ngọc Ánh.',
    E20: '515 của Đại An; 632 của Ngọc Ánh.', E21: '511 của Ngọc Ánh; 635 của Gia Hưng.',
  }[a];
}
const SO_DAI_AN = 'Sổ riêng của Đại An, vì Quế Lâm đã nhập vào Đại An. Đây không phải bút toán hợp nhất (TT99 Điều 23 khoản 1).';
const THUE_HN = KHONG_DV + ' Thuế hoãn lại này chỉ có trên hợp nhất.';
const CHIA_NCI = KHONG_DV + ' Chỉ chia lại giữa công ty mẹ và NCI trên hợp nhất.';
// but toan cua vi du rieng: ten bai > tieu de but toan > [sua so cua, ghi o (bo trong la bang hop nhat)]
const NOI_GHI = {
  'Đầu tư và LTTM': { 'Ghi hết LTTM còn lại': [KHONG_DV + ' LTTM chỉ có trên hợp nhất.'] },
  'Cổ tức nội bộ': { 'Công ty mẹ 100% vốn Nhà nước': ['515, 221 của công ty mẹ.'] },
  'Công ty liên kết': {
    'Ghi phần lãi sau khi đã trừ': ['222 của Đại An, đang ghi theo giá gốc. Sổ Phú Thịnh không bị sửa.'],
    'Bán xuôi: hoãn lãi bán cho liên kết': ['511, 632 của Đại An (bên bán). Sổ K không bị sửa.'],
    'Bán xuôi: thuế hoãn lại': [THUE_HN],
    'Bán ngược: giảm khoản đầu tư': ['222 của Đại An. Sổ K (bên bán) không bị sửa.'],
  },
  'Phạm vi và tỷ lệ': { 'Đơn vị khác trong tập đoàn cũng góp vốn vào Liên Minh': ['228 của Cát Tường. NCI chỉ có trên hợp nhất.'] },
  'Bảng tách chênh lệch đầu tư': {
    'Chuyển phần vốn tăng của Đại An sang vốn khác': ['4111 của Kiến An.'],
    'Loại trừ theo cơ cấu vốn mới': ['4111, 4112 của Kiến An; 221 của Đại An. LTTM chỉ có trên hợp nhất.'],
  },
  'Make up và Revert': {
    'Phân loại lại': ['222, 228 của Cát Tường (bên giữ 5%).'],
    'Tính theo vốn chủ': ['222 của Cát Tường, đang ghi theo giá gốc. Sổ Mỹ Hòa không bị sửa.'],
    'Tách phần NCI trong lãi năm nay': [KHONG_DV + ' Chỉ tách lãi hợp nhất cho NCI.'],
    'Đảo vốn chủ của đơn vị': ['222, 421 và phần lãi liên kết mà Bảo Tín đang ghi.'],
    'Chuyển giá gốc sang công ty con': ['221, 222 của Bảo Tín.'],
    'Loại NCI trùng sau Revert': [KHONG_DV + ' NCI này có trên báo cáo hợp nhất của Cát Tường.'],
  },
  'Công nợ và vay nội bộ': {
    'Đại An tự bù trừ với công ty X': ['331, 131 của Đại An, chi tiết công ty X.', 'Báo cáo riêng của Đại An, trước khi cộng ngang. Không ghi trên bảng hợp nhất.'],
    'Loại khoản vay theo đúng kỳ hạn': ['341 của bên vay; 1283 của bên cho vay.'],
  },
  'Mua rẻ và mua nhiều lần': {
    'Loại trừ đầu tư sau khi đánh giá lại phần cũ': ['vốn chủ của Sao Mai; 221 của Đại An. LTTM và NCI chỉ có trên hợp nhất.'],
    'Loại trừ đầu tư, ghi lãi mua rẻ': ['4111 của Rạng Đông; 221 của Đại An. Lãi mua rẻ chỉ có trên hợp nhất.'],
    'Chênh lệch từ giá gốc lên vốn chủ': ['221 của Đại An, đang ghi theo giá gốc.'],
    'Chênh lệch từ vốn chủ lên giá trị hợp lý': ['221 của Đại An. Sổ riêng Đại An không ghi khoản 40 này.'],
  },
  'Vốn công ty con biến động': {
    'Phần tăng nhỏ hơn vốn góp': [CHIA_NCI],
    'Bỏ cổ phiếu quỹ của công ty con': ['419 của Ưu Việt. NCI chỉ có trên hợp nhất.'],
    'Phần của mẹ giảm': [CHIA_NCI],
    'Tách phần lãi của NCI, gồm cổ tức ưu đãi': [CHIA_NCI],
  },
  'Đổi trạng thái': {
    'Đưa BCTC riêng về như chưa bán': ['221, 515, 112 của Đại An.'],
    'Đưa công ty con đã bán ra khỏi hợp nhất': ['112 của Đại An; tài sản, nợ của An Khê. LTTM và NCI chỉ có trên hợp nhất.'],
    'Dừng hợp nhất, phần còn lại theo vốn chủ': ['222 và lãi bán 515 của Đại An.'],
    'Giảm NCI, chênh lệch vào 421': ['221 của Đại An. NCI chỉ có trên hợp nhất.'],
    'Loại lãi bán trên BCTC riêng': ['515, 221 của Đại An.'],
    'Ghi kết quả bán trên hợp nhất': [KHONG_DV + ' LTTM và NCI chỉ có trên hợp nhất.'],
    'Ghi kết quả bán khi lỗ': [KHONG_DV + ' LTTM và NCI chỉ có trên hợp nhất.'],
  },
  'Chuyển giao trong tập đoàn': {
    'Loại lãi của Cát Tường': ['515 của Cát Tường (bên bán); 221 của Đại An (bên mua).'],
    'Ghi lại phần sở hữu': [CHIA_NCI],
    'Loại trừ đầu tư và lãi của Đại An': ['515 của Đại An (bên bán); vốn chủ của Phước Long; 221 của Cát Tường (bên mua). LTTM chỉ có trên hợp nhất.'],
    'Giảm NCI theo cơ cấu mới': [CHIA_NCI],
  },
  'Sáp nhập công ty con': {
    'Nhận tài sản thuần mua từ bên ngoài': ['', SO_DAI_AN],
    'Đại An nhận tài sản thuần của Quế Lâm': ['', SO_DAI_AN],
    'Kết chuyển hằng năm': ['', SO_DAI_AN],
    'Loại công nợ giữa hai bên': ['', SO_DAI_AN],
  },
  'Thu chi khác chỉ tiêu': {
    'Phí nhãn hiệu': ['511 của Đại An; 642 của Bảo Tín.'],
    'Sửa bút toán tự động': [KHONG_DV + ' Chỉ sửa lại bút toán tự động đã ghi sai chỉ tiêu; 642 đang nằm trên sổ bên mua.'],
    'Bút toán chung ghi vào 642 nhưng bên mua ghi 641': [KHONG_DV + ' Chỉ sửa lại bút toán chung đã ghi sai chỉ tiêu; 641 đang nằm trên sổ bên mua.'],
    'Thu nhập khác với chi phí bán hàng': ['711 của Cát Tường; 641 của Đông Hải.'],
    'Phí chỉ ghi ở một phía': ['131, 511 của Đại An (bên ghi thiếu).', 'Sổ riêng của Đại An, vì đây là lỗi bỏ sót của Đại An, phải sửa trước khi phát hành BCTC (VAS 29 đoạn 22). Không ghi trên bảng hợp nhất.'],
    'Rồi loại trừ cả cặp': ['511, 131 của Đại An; 642, 331 của Đông Hải.'],
  },
  'Dự phòng nội bộ': {
    'Hoàn dự phòng phải thu nội bộ': ['2293, 642 của Đại An (bên trích dự phòng).'],
    'Thuế hoãn lại': [THUE_HN],
    'Hoàn dự phòng đầu tư vào công ty con': ['2292, 635 của Đại An (bên trích dự phòng).'],
    'Thuế của khoản hoàn dự phòng đầu tư': [THUE_HN],
    'Mang sang dự phòng phải thu': ['2293, 421 của Đại An.'],
    'Mang sang thuế': [THUE_HN],
    'Loại số dư và khoản hoàn nhập': ['2293, 642, 421 của Đại An.'],
    'Thuế đi kèm': [THUE_HN],
  },
  'Hàng thành TSCĐ, góp vốn, dự phòng hàng': {
    'Loại doanh thu, giá vốn, lãi trong nguyên giá': ['511, 632 của Đại An (bên bán); 211 của Bảo Tín (bên mua).'],
    'Giảm khấu hao': ['214, 642 của Bảo Tín (bên đang dùng tài sản).'],
    'Thuế hoãn lại': [THUE_HN],
    'Loại thu nhập, chi phí bán TSCĐ': ['711, 811 của Cát Tường (bên bán); 211, 214 của Đại An (bên mua).'],
    'Giảm khấu hao thiết bị mua nội bộ': ['214, 642 của Đại An (bên đang dùng tài sản).'],
    'Thuế hoãn lại của lãi bán TSCĐ': [THUE_HN],
    'Loại lãi góp vốn': ['711 của Đại An (bên góp vốn); 211 của công ty con nhận góp.'],
    'Phần của NCI trong lãi bán thiết bị': [CHIA_NCI],
    'Loại dự phòng': ['2294, 632 của bên mua (bên trích dự phòng).'],
    'Loại doanh thu và chi phí bảo hành': ['511 của bên làm bảo hành; 641 của bên bán đã lập dự phòng.'],
  },
  'Ngân hàng thành viên': {
    'Tiền gửi của Đại An tại Khải Hoàn': ['311 của Khải Hoàn; 112 của Đại An.'],
    'Khoản vay nội bộ': ['341 của Bảo Tín và Cát Tường; 1283 của Khải Hoàn.'],
    'Lãi cho vay': ['511 của Khải Hoàn; 635 của Bảo Tín.'],
    'Lãi tiền gửi': ['515 của Đại An; 632 của Khải Hoàn.'],
    'Lãi dự thu, dự trả': ['335 của bên vay; 138 của Khải Hoàn.'],
  },
  'Công trình và tài sản nội bộ': {
    'Doanh thu nội bộ và lãi trong XDCB': ['511, 632 của Trường Sơn (nhà thầu); 241 của chủ đầu tư.'],
    'Thuế hoãn lại': [THUE_HN],
    'Đại An cho Bảo Tín thuê tòa nhà': ['217, 2147 của Đại An (bên cho thuê).'],
    'Loại doanh thu và chi phí thuê': ['511 của Đại An; 642 của Bảo Tín.'],
  },
  'Chuyển đổi ngoại tệ': {
    'Chuyển 20% chênh lệch sang NCI': [KHONG_DV + ' Chênh lệch quy đổi chỉ phát sinh khi đổi báo cáo của con sang VND.'],
    'Loại số dư cho vay nội bộ bằng ngoại tệ': ['341 của Hoàng Mai (bên vay); 1283 của Đại An (bên cho vay).'],
    'Nếu khoản vay là phần đầu tư thuần': ['515 của Đại An (bên cho vay).'],
  },
  'Chuẩn hóa số liệu': { 'Đưa về chính sách mẹ': ['632, 421, 242 của công ty con.', 'Báo cáo của công ty con dùng để hợp nhất, sửa trước khi cộng ngang. Sổ riêng của con vẫn theo chính sách của con (TT202 Điều 10 khoản 4 điểm a).'] },
  'Khép sổ': { 'Kết chuyển phần lợi nhuận giảm': [KHONG_DV + ' Chỉ chuyển tổng ảnh hưởng của các bút toán hợp nhất sang 421.'] },
  'Thay đổi theo TT99': { 'Loại cổ tức nội bộ từ năm 2026': ['332 của Bảo Tín; 138 của Đại An.'] },
};
const noiGhiBai = title => { const n = (NOI_GHI[LESSONS[lesson].t] || {})[title]; return n ? GO(...n) : GO(); };
// bai Ma tran cong no: khac thoi diem thi ghi tren hop nhat; don vi ghi sai, ghi thieu thi don vi do sua so
const IC_GHI = {
  a: GO('131 của Cát Tường. Hai bên đều ghi đúng sổ của mình, chỉ khác ngày.'),
  b: GO('331 của Đông Hải; 151 chỉ ghi trên hợp nhất. Hàng chưa về nên Đông Hải chưa ghi, không phải ghi sai.'),
  d: GO('131, 511 của Đại An (bên ghi thiếu); 642 của Đông Hải.', 'Hai dòng đầu ghi ở sổ riêng của Đại An, vì là lỗi bỏ sót, phải sửa trước khi phát hành BCTC (VAS 29 đoạn 22). Hai dòng sau (loại 511 với 642) ghi ở bảng hợp nhất.'),
  f: GO('đối tượng phải trả trong 331 của Cát Tường.', 'Sổ riêng của Cát Tường, vì Cát Tường ghi nhầm đối tượng, phải sửa trước khi phát hành BCTC (VAS 29 đoạn 22).'),
  h: GO('đối tượng phải thu trong 138 của Đông Hải.', 'Sổ riêng của Đông Hải, vì Đông Hải ghi nhầm đối tượng, phải sửa trước khi phát hành BCTC (VAS 29 đoạn 22).'),
};
const whyHtml = w => !w ? '' : w[0] === '<' ? w : w.length > 110 && tachCau(w).length > 1 ? dsCau(w, 'why ds-cau') : `<p class="why">${w}</p>`;
const ddHtml = (t, v, c, n) => `<div class="dan-dat"><p><b>Tình huống trên sổ riêng:</b> ${t}</p><p><b>Vì sao tập đoàn phải điều chỉnh:</b> ${v}</p><p><b>Từng bước ra bút toán:</b></p>${dsBuoc(c)}<p><b>Nếu bỏ sót:</b> ${n}</p></div>`;
const danDat = id => { const d = DD[id.split('.')[0]]; return d ? ddHtml(d.tinh_huong, d.vi_sao, d.cach_nghi, d.neu_khong) : ''; };
// v59b: but toan trong bai tinh huong rieng, tra theo ten bai dang mo va tieu de but toan (src/dan-dat-bai.json, bien DDB)
const danDatBai = title => { const d = (DDB[LESSONS[lesson].t] || {})[title]; return d ? ddHtml(d.t, d.v, d.c, d.n) : ''; };
// v62 (Ngo Ba Hung 2026-12-03): cau giai thich trong du-lieu.json (so final, khong sua file) co so da lam tron; luc hien thi thay bang so du thap phan tinh tu chinh du lieu
const gtDayDu = e => {
  const id = e.id.split('.'), g = e.giai_thich;
  if (id[0] === 'E15') { const n = D.nci_chi_tiet[year]; return g.replace(/(Cát Tường[^=]*= )-?[\d.]+/, '$1' + soVN(n.B)).replace(/(Đông Hải[^=]*= )-?[\d.]+/, '$1' + soVN(n.C)); }
  return g;
};
// v124 (Ngo Ba Hung 2026-12-21): LK, NCI la chi tieu tren bao cao, khong phai tai khoan so cai; ma so theo TT43/2026
const CT_BC = { LK: ' (PL, mã số 27)', NCI: ' (PL, mã số 62)' };
// v133 (Ngo Ba Hung 2026-12-22): nam 2027 ghi ro but toan nao mang sang, but toan nao lap lai tu nam 2026
const MANG_SANG = { E04a: 'E04', E06a: 'E07', E06b: 'E08', E15a: 'E15', E16a: 'E16' };
const gocMangSang = e => { const [g, duoi] = e.id.split('.'); return MANG_SANG[g] && D.but_toan_hop_nhat[year - 1] ? D.but_toan_hop_nhat[year - 1].find(b => b.id === MANG_SANG[g] + (duoi ? '.' + duoi : '')) : null; };
const laLapLai = e => /^E0[0-3](\.|$)/.test(e.id) && !!D.but_toan_hop_nhat[year - 1];
const noCo = e => `Nợ ${e.dong.filter(l => l.no).map(l => l.tk).join(', ')} / Có ${e.dong.filter(l => l.co).map(l => l.tk).join(', ')}`;
const soBt = e => e.dong.reduce((s, l) => s + l.no, 0);
// Dau hien thi: nguon von, von chu ghi Co la duong; tai san, chi phi ghi No la duong
const dauTk = tk => ['421', '429'].includes(tk) ? -1 : 1;
const coDau = v => (so6(v) < 0 ? '−' : '+') + soVN(Math.abs(v));
function nhanMangSang(e) {
  const g = gocMangSang(e);
  if (g) return `<p class="mang-sang"><b>Mang sang từ năm ${year - 1}.</b> Gốc là ${g.id} năm ${year - 1}: ${noCo(g)}, số ${soVN(soBt(g))}.<br><b>Trong số tổng năm ${year}:</b> ${e.dong.map(l => { const c = dauTk(l.tk); return `${l.tk} là ${soVN(c * D.hop_nhat[year][l.tk])}${l.tk === '421' ? ' (chưa cộng lãi năm nay)' : ''}, đã gồm ${coDau(c * (l.no - l.co))} của bút toán này`; }).join('; ')}.</p>`;
  return laLapLai(e) ? `<p class="mang-sang"><b>Lặp lại từ năm ${year - 1}.</b> Ghi y như năm trước, cùng tài khoản, cùng số.</p>` : '';
}
// v136 (Ngo Ba Hung 2026-12-22): nam 2027 tach bang 1 (but toan nam truoc mang sang), bang 2 (but toan cua nam nay), bang 3 (tong final)
const tuNamTruoc = e => laLapLai(e) || !!gocMangSang(e);
const btNo = (e, tk) => e.dong.reduce((s, l) => s + (l.tk === tk ? l.no - l.co : 0), 0);
function bangBt(list, cot) {
  const tong = k => list.reduce((s, e) => s + e.dong.reduce((a, l) => a + l[k], 0), 0);
  return `${UNIT('triệu VND')}<div class="scroll bang-bt"><table><thead><tr><th class="l">Bút toán, tài khoản</th><th>Nợ</th><th>Có</th></tr></thead><tbody>${list.map(e =>
    `<tr class="bt-dau"><td class="l" colspan="3"><b>${e.id}. ${e.tieu_de}</b>${cot ? `<small>${cot(e)}</small>` : ''}</td></tr>` + e.dong.map(l => `<tr><td class="l">${l.no ? 'Nợ' : 'Có'} ${l.tk} – ${accName[l.tk]}${CT_BC[l.tk] || ''}</td><td>${fmt(l.no)}</td><td>${fmt(l.co)}</td></tr>`).join('')).join('')}
    <tr class="total"><td class="l">Cộng</td><td>${fmt(tong('no'))}</td><td>${fmt(tong('co'))}</td></tr></tbody></table></div>`;
}
const gocBt = e => { const g = gocMangSang(e); return g ? `Ghi lại từ ${g.id} năm ${year - 1}: ${noCo(g)}` : `Ghi y như năm ${year - 1}`; };
function bangTongBt(list) {
  const a = list.filter(tuNamTruoc), b = list.filter(e => !tuNamTruoc(e)), cong = (l, tk) => l.reduce((s, e) => s + btNo(e, tk), 0);
  const rows = D.tai_khoan.filter(x => list.some(e => e.dong.some(l => l.tk === x.ma && (l.no || l.co)))).map(x => { const p = cong(a, x.ma), q = cong(b, x.ma), v = so6(p + q); return [`${x.ma} – ${x.ten}`, p, q, v > 0 ? v : 0, v < 0 ? -v : 0]; });
  const s = k => rows.reduce((t, r) => t + r[k], 0);
  return table(['Tài khoản', `Bảng 1<br><small>từ ${year - 1}</small>`, `Bảng 2<br><small>của ${year}</small>`, 'Final Nợ', 'Final Có'], [...rows, ['Cộng', s(1), s(2), s(3), s(4)]], true).replace('class="scroll"', 'class="scroll bang-final"');
}
const KHONG_MS = [
  [/^E(09|10|18|19)/, () => `Bù trừ công nợ, vay, tiền gửi chỉ xử lý số dư cuối năm. Năm ${year} bù trừ theo số dư 31/12/${year}.`],
  [/^E(05|11|20|21)/, () => `Doanh thu, chi phí nội bộ có hai vế cùng nằm trong kết quả kinh doanh và bằng nhau, nên không làm đổi lãi năm ${year - 1}.`],
  [/^E1[234]/, () => `Cổ tức Bảo Tín năm ${year - 1} (E12) làm 421 của Đại An tăng, 421 của Bảo Tín giảm cùng số, cộng ngang lại thì tự hết.`]];
function haiBangBt(list, chiTiet) {
  const a = list.filter(tuNamTruoc), b = list.filter(e => !tuNamTruoc(e));
  const gt = (l, so, mo) => chiTiet && l.length ? `<details class="chon ct-bt"${mo ? ' open' : ''}><summary>Giải thích từng bút toán của bảng ${so} (${l.length})</summary>${l.map(entryHtml).join('')}</details>` : '';
  const viSao = KHONG_MS.filter(([k]) => list.some(e => k.test(e.id))).map(([, f]) => `<li>${f()}</li>`).join('');
  return `<h4 class="bt-1">Bảng 1. Bút toán năm ${year - 1} mang sang</h4>${a.length ? bangBt(a, gocBt) + gt(a, 1) : `<p>Bài này không có bút toán mang sang.</p><ul>${viSao}</ul>`}
    <h4 class="bt-2">Bảng 2. Bút toán của năm ${year}</h4>${b.length ? bangBt(b) + gt(b, 2, true) : '<p>Bài này không có bút toán riêng của năm nay.</p>'}
    <h4 class="bt-3">Bảng 3. Bút toán tổng final năm ${year}</h4><p>Bảng 1 + Bảng 2, gộp theo tài khoản. Hai cột giữa: ghi Nợ là số dương, ghi Có nằm trong ngoặc.</p>${bangTongBt(list)}`;
}
function entryHtml(e) {
  const rows = e.dong.map(l => `<tr><td class="l">${l.no ? 'Nợ' : 'Có'} ${l.tk} – ${accName[l.tk]}${CT_BC[l.tk] || ''}</td><td>${fmt(l.no)}</td><td>${fmt(l.co)}</td></tr>`).join('');
  return `<div class="entry"><h3>${e.id}. ${e.tieu_de}${e.wp ? ' ' + wpTag(e.wp, e.id) : ''}</h3>${nhanMangSang(e)}${danDat(e.id)}${whyHtml(gtDayDu(e))}${GO(noiGhiE(e.id))}${UNIT('triệu VND')}
    <div class="scroll"><table><thead><tr><th class="l">Tài khoản</th><th>Nợ</th><th>Có</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}
function entriesCard(ids) {
  const list = pick(ids);
  return `<div class="card"><h3>Bút toán năm ${year}</h3>${list.length ? (D.but_toan_hop_nhat[year - 1] ? haiBangBt(list, true) : list.map(entryHtml).join('')) : '<p>Năm này không có bút toán thuộc bài học này.</p>'}</div>`;
}
function quiz(id, question, answer, explain) {
  return `<div class="card quiz"><label for="${id}">${id.startsWith('a-') && BAI_FINAL(lesson) ? TAG_RIENG + ' ' : ''}${question}</label>
    <input id="${id}" inputmode="decimal" autocomplete="off"> <button class="btn" data-quiz="${id}" data-ans="${answer}">Kiểm tra</button>
    <span class="fb" id="${id}-fb" role="status" data-explain="${explain}"></span></div>`;
}
const UNIT = t => `<p class="unit">Đơn vị: ${t}</p>`;
const UNIT_RIENG = { 'Công ty có 1.000 cổ phiếu': 'cổ phiếu', 'Tồn tại Đông Hải': 'số lượng theo sản phẩm; đơn giá, giá vốn và lãi theo triệu VND', 'Khoản mục': 'cột USD là nghìn USD; tỷ giá là nghìn VND/USD; cột cuối là triệu VND', 'Tài khoản, tỷ đồng': 'tỷ VND', 'Y mua cổ phiếu quỹ, tỷ đồng': 'tỷ VND', 'Tính cho Z, tỷ đồng': 'tỷ VND', 'Khoản mục, tỷ đồng': 'tỷ VND', 'TSCĐ hữu hình, tỷ đồng': 'tỷ VND', 'Chỉ tiêu, tỷ đồng': 'tỷ VND', 'Mua và bán công ty con, tỷ đồng': 'tỷ VND' };  // v52: Vi du 3 PL3 tinh bang ty dong
function tableUnit(head, rows) {
  if (!rows.some(r => r.some(c => typeof c === 'number'))) return '';
  return UNIT(UNIT_RIENG[head[0]] || 'triệu VND');
}
// Sua boi Ngo Ba Hung - Ngay: 2026-11-16 (v46): cot co chu dai thi ca cot (ke ca o chu ngan va tieu de) can trai, khong lech kieu trong mot cot
function table(head, rows, totalLast) {
  const trong = c => typeof c !== 'string' || /<(select|input|button)/.test(c) ? '' : c.replace(/<br>/g, ' ').replace(/<[^>]*>/g, '').trim();  // v138: xet chu ben trong the, o mo dau bang <b> van can trai
  const dai = c => trong(c).length > 14;
  const so = c => typeof c === 'number' || (typeof c === 'string' && /^[\d.,%()×x+\-−–\s/]*$/.test(trong(c)));
  const cotChu = head.map((h, j) => j && (rows.some(r => dai(r[j])) || rows.filter(r => trong(r[j]) && !so(r[j])).length > rows.filter(r => so(r[j]) && r[j] !== '' && r[j] !== '–').length));
  const laChu = (c, j) => trong(c) !== '' && (dai(c) || (cotChu[j] && c !== '–'));
  const chu = head.length > 2 && cotChu.slice(1).every(Boolean);  // v128: bang toan chu, tren dien thoai xep doc
  const nhan = j => chu ? ` data-n="${String(head[j]).replace(/<[^>]*>/g, '').replace(/"/g, '&quot;')}"` : '';
  return `${tableUnit(head, rows)}<div class="scroll${chu ? ' chu' : ''}"><table><thead><tr>${head.map((h, i) => `<th class="${i ? (cotChu[i] ? 't' : '') : 'l'}">${h}</th>`).join('')}</tr></thead><tbody>${
    rows.map((r, i) => `<tr class="${totalLast && i === rows.length - 1 ? 'total' : ''}">${r.map((c, j) => j ? `<td${laChu(c, j) ? ' class="t"' : ''}${nhan(j)}>${typeof c === 'number' ? fmt(c) : c}</td>` : `<td class="l">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
//--- Ket thuc sua Ngo Ba Hung 2026-11-16 (v46) ---*
const IC_MUC = 10;
const IC = [
  { id: 'a', tk: '131', thu: 'B', tra: 'M', pt: 200, ptr: 180, loai: 'Bút toán', vd: 'Ngày 31/12 Đại An chuyển khoản trả Cát Tường 20 tiền hàng và ghi giảm phải trả; tiền về tài khoản Cát Tường ngày 02/01 năm sau, nên cuối năm Cát Tường chưa ghi giảm phải thu.', bt: [['Nợ 113 – Tiền đang chuyển', 20, 0], ['Có 131 – Phải thu khách hàng', 0, 20]], ptS: 180, ptrS: 180 },
  { id: 'b', tk: '131', thu: 'A', tra: 'C', pt: 150, ptr: 120, loai: 'Bút toán', vd: 'Ngày 30/12 Bảo Tín xuất kho giao Đông Hải lô hàng giá bán 30, xuất hóa đơn và ghi doanh thu, phải thu; hàng đến kho Đông Hải ngày 03/01 năm sau, nên cuối năm Đông Hải chưa ghi nhận hàng và phải trả. Doanh thu, giá vốn và lãi chưa thực hiện của lô hàng này loại trừ như bài Hàng tồn kho nội bộ.', bt: [['Nợ 151 – Hàng đang đi đường', 30, 0], ['Có 331 – Phải trả người bán', 0, 30]], ptS: 150, ptrS: 150 },
  { id: 'c', tk: '138', thu: 'M', tra: 'A', pt: 90, ptr: 90, loai: 'Khớp', vd: 'Đại An chi hộ Bảo Tín 90, hai bên ghi phải thu khác và phải trả khác bằng nhau.', bt: [], ptS: 90, ptrS: 90 },
  { id: 'd', tk: '131', thu: 'M', tra: 'C', pt: 60, ptr: 100, loai: 'Bút toán', vd: 'Ngày 28/12 Đại An làm dịch vụ tư vấn cho Đông Hải giá 40 và gửi hóa đơn. Đông Hải đã ghi chi phí và phải trả 40 (tổng phải trả 100), nhưng Đại An chưa ghi doanh thu và phải thu khoản này (tổng phải thu mới 60). Sau khi ghi bổ sung, doanh thu này được loại cùng chi phí của Đông Hải.', bt: [['Nợ 131 – Phải thu khách hàng', 40, 0], ['Có 511 – Doanh thu', 0, 40], ['Nợ 511 – Doanh thu (loại nội bộ)', 40, 0], ['Có 642 – Chi phí quản lý (Đông Hải)', 0, 40]], ptS: 100, ptrS: 100 },
  { id: 'e', tk: '138', thu: 'B', tra: 'A', pt: 80, ptr: 75, loai: 'Giải thích', vd: 'Cát Tường chuyển khoản trả hộ nhà cung cấp của Bảo Tín 75, ngân hàng thu phí chuyển tiền 5. Cát Tường ghi phải thu Bảo Tín cả 80, Bảo Tín chỉ ghi phải trả 75 vì chưa đồng ý chịu phí. Khoản 5 nhỏ, chờ hai bên thống nhất: không ghi bút toán, đưa vào danh sách chênh lệch còn lại.', bt: [], ptS: 80, ptrS: 75 },
  { id: 'f', tk: '131', thu: 'C', tra: 'B', pt: 50, ptr: 0, loai: 'Bút toán', vd: 'Cát Tường mua hàng của Đông Hải 50, Đông Hải đã ghi phải thu Cát Tường 50, nhưng kế toán Cát Tường ghi phải trả nhầm đối tượng thành Bảo Tín. Chỉ sửa đối tượng trong 331, tổng phải trả không đổi.', bt: [['Nợ 331 – Phải trả Bảo Tín', 50, 0], ['Có 331 – Phải trả Đông Hải', 0, 50]], ptS: 50, ptrS: 50 },
  { id: 'g', tk: '131', thu: 'A', tra: 'B', pt: 0, ptr: 50, loai: 'Bút toán', vd: 'Cát Tường ghi phải trả Bảo Tín 50 trong khi Bảo Tín không có khoản phải thu nào. Đây là mặt còn lại của cặp Đông Hải và Cát Tường, bút toán đã ghi ở cặp đó.', bt: [], ptS: 0, ptrS: 0 },
  { id: 'h', tk: '138', thu: 'C', tra: 'M', pt: 70, ptr: 0, loai: 'Bút toán', vd: 'Đông Hải ghi phải thu khác Đại An 70, nhưng đây là khoản Đông Hải ứng trước cho một khách hàng ngoài tập đoàn; Đại An chỉ đứng ra bảo lãnh, khách hàng chưa vỡ nợ nên Đại An không ghi phải trả. Người nợ thật là khách hàng ngoài tập đoàn. Không phải công nợ nội bộ nên không bù trừ, chuyển sang phải thu ngoài.', bt: [['Nợ 138 – Phải thu khác (khách hàng ngoài tập đoàn)', 70, 0], ['Có 138 – Phải thu khác (Đại An)', 0, 70]], ptS: 0, ptrS: 0 },
];
const icSum = f => IC.reduce((s, p) => s + f(p), 0);
// v98: nhieu phuong an xu ly hon, ly do chon tung phuong an, nguong de lai giai thich
const IC_TONG = 20;
const IC_PA = ['Ghi tiền hoặc hàng đang đi đường', 'Ghi bổ sung ở bên ghi thiếu', 'Sửa đối tượng công nợ', 'Không xử lý ở cặp này (đã sửa ở cặp đối ứng)', 'Chuyển sang công nợ ngoài tập đoàn', 'Để lại và giải thích (dưới ngưỡng)', 'Bù trừ cho khớp', 'Đưa chênh lệch vào chi phí khác'];
const IC_CACH = {
  a: [0, 'Nghiệp vụ đúng, chỉ khác thời điểm: tiền rời Đại An ngày 31/12, về Cát Tường ngày 02/01. Chênh lệch 20 vượt ngưỡng 10 và đã rõ nguyên nhân, nên ghi Nợ 113 / Có 131 chứ không để lại.'],
  b: [0, 'Hàng xuất ngày 30/12, đến kho ngày 03/01: khác thời điểm. Chênh lệch 30 vượt ngưỡng, nên ghi Nợ 151 / Có 331 để hai bên khớp, rồi loại doanh thu, giá vốn và lãi chưa thực hiện của lô hàng.'],
  d: [1, 'Nghiệp vụ có thật (đã có hóa đơn) nhưng Đại An bỏ sót. Lỗi bỏ sót phải sửa dù lớn hay nhỏ, vì làm thiếu cả doanh thu lẫn phải thu. Ghi bổ sung ở Đại An rồi loại cặp doanh thu, chi phí nội bộ.'],
  e: [5, 'Đã rõ nguyên nhân và có chứng từ (phí chuyển tiền của ngân hàng). Số 5 dưới ngưỡng từng khoản 10, không phải lỗi bỏ sót, sai đối tượng hay sai tài khoản, và tổng các khoản để lại (5) dưới ngưỡng tổng 20. Ghi hay không ghi khoản phí này đều không làm sai đáng kể chỉ tiêu nào, nên được để lại, ghi vào danh sách chênh lệch còn lại kèm giải thích.'],
  f: [2, 'Tổng phải trả của Cát Tường đúng, chỉ ghi sai người nhận. Sửa đối tượng trong 331 để từng cặp khớp; số trên báo cáo không đổi. Lỗi sai đối tượng phải sửa dù nhỏ, vì để lại thì kỳ sau đối chiếu vẫn lệch.'],
  g: [3, 'Ô này là mặt kia của lỗi ghi nhầm đối tượng ở cặp Đông Hải – Cát Tường. Sửa ở cặp đó thì ô này tự về 0; ghi thêm bút toán ở đây là sửa hai lần.'],
  h: [4, 'Đại An không có nghĩa vụ trả (chỉ bảo lãnh, khách hàng chưa vỡ nợ), nên đây không phải công nợ nội bộ. Chuyển sang phải thu khách hàng ngoài tập đoàn, không bù trừ.'],
};
const icPhanHoi = p => { const a = icAns[kN(p.id)]; if (!a) return ''; return a === icDung(p) ? '✓ ' + IC_CACH[p.id][1] : '✗ Chưa đúng. Xem lại nguyên nhân ở ô ma trận và điều kiện ngưỡng.'; };
const icDung = p => IC_PA[(IC_CACH[p.id] || [])[0]];
const icNguong = () => box('Giả định ngưỡng: khi nào được để lại và chỉ giải thích', `<h4>Quy định bắt buộc: tìm ra hết chênh lệch</h4><ul><li><b>Mọi chênh lệch đều phải tìm ra nguyên nhân và chứng từ,</b> dù lớn hay nhỏ. Ngưỡng không miễn việc này.</li><li><b>Tổng các khoản đã giải thích phải bằng đúng tổng chênh lệch.</b> Còn 1 đồng chưa rõ thì chưa xong đối chiếu.</li><li><b>Chưa rõ nguyên nhân thì không được</b> để lại, bù trừ cho khớp hay đưa vào chi phí.</li><li><b>Căn cứ:</b> số dư nội bộ phải được đối chiếu rồi loại trừ hoàn toàn (TT202 Điều 32 khoản 1, 2).</li></ul><h4>Ngưỡng: chỉ quyết định có ghi bút toán hay không</h4><p>Các thông tư không quy định ngưỡng. Bài giả định <strong>ngưỡng từng khoản ${IC_MUC}</strong> và <strong>ngưỡng tổng các khoản để lại ${IC_TONG}</strong> (triệu VND). Một chênh lệch chỉ được để lại và giải thích khi thỏa <strong>cả bốn</strong> điều kiện:</p>
  <ol><li>Đã tìm ra nguyên nhân và có chứng từ.</li><li>Số tiền không vượt ngưỡng từng khoản.</li><li>Không phải lỗi bỏ sót nghiệp vụ, sai đối tượng hay sai tài khoản. Các lỗi này dù nhỏ vẫn sửa, vì làm sai chỉ tiêu hoặc kỳ sau đối chiếu vẫn lệch.</li><li>Cộng dồn các khoản để lại không vượt ngưỡng tổng.</li></ol>
  <p>Thiếu một điều kiện là phải ghi bút toán. Khoản để lại vẫn ghi vào danh sách chênh lệch còn lại (WP 23300) với nguyên nhân, người xác nhận và cách xử lý ở kỳ sau.</p>
  ${table(['Tình huống', 'Dưới ngưỡng', 'Vượt ngưỡng'], [['Khác thời điểm (tiền, hàng đang đi đường)', 'Được để lại nếu đã có chứng từ', 'Ghi trên bảng hợp nhất. Tiền: Nợ 113 / Có 131. Hàng: Nợ 151 / Có 331'], ['Phí ngân hàng, chênh lệch làm tròn, tỷ giá nhỏ', 'Để lại, giải thích', 'Bên chịu phí ghi trên sổ riêng: Nợ tài khoản chi phí / Có 131 hoặc 138 đang lệch'], ['Bỏ sót nghiệp vụ, sai đối tượng, sai tài khoản', 'Bên ghi sai vẫn sửa trên sổ riêng của mình', 'Bên ghi sai sửa trên sổ riêng của mình'], ['Chưa rõ nguyên nhân', 'Không được để lại: tìm tiếp', 'Không được để lại: tìm tiếp']])}
  <p style="margin-top:10px">Ngưỡng do kế toán tập đoàn đặt trong quy chế hợp nhất, thường bám mức sai sót rõ ràng không đáng kể mà kiểm toán dùng khi tổng hợp sai sót (VSA 450).</p>`);
// v70 (Ngo Ba Hung 2026-12-03): ma tran theo tung cap tai khoan 131/331, 138/338 (v72: bo 136/336, cap Cat Tuong - Dai An ghi 131/331)
const IC_TK = { 131: ['131 – Phải thu khách hàng', '331 – Phải trả người bán'], 138: ['138 – Phải thu khác', '338 – Phải trả khác'] };
let icTk = '';
let icPick = 'a';
const icAns = {};
function icDetail() {
  const p = IC.find(x => x.id === icPick);
  const bt = p.bt.length ? (IC_GHI[p.id] || '') + table(['Tài khoản', 'Nợ', 'Có'], p.bt) : '<p>Không có bút toán sửa chênh lệch ở dòng này.</p>';
  return `<h3>${short(p.thu)} phải thu, ${short(p.tra)} phải trả · ${p.tk}/${+p.tk + 200}</h3>
    ${table(['Đối chiếu', 'Số tiền'], [[short(p.thu) + ' ghi phải thu', p.pt], [short(p.tra) + ' ghi phải trả', p.ptr], ['Chênh lệch', p.pt - p.ptr]], true)}
    <p style="margin-top:10px"><strong>Nguyên nhân${p.loai === 'Khớp' ? '' : p.loai === 'Bút toán' ? ' (phải ghi bút toán)' : ' (để lại và giải thích)'}:</strong></p>${dsCau(p.vd)}${IC_CACH[p.id] ? `<p><strong>Cách xử lý: ${icDung(p)}.</strong></p>${dsCau(IC_CACH[p.id][1])}` : ''}${bt}${icLoai(p)}`;
}
// v69 (Ngo Ba Hung 2026-12-03): sau buoc sua chenh lech, moi cap van phai loai tru cong no noi bo phan khop
function icLoai(p) {
  const k = Math.min(p.ptS, p.ptrS), du = p.ptS - p.ptrS;
  if (!k) return `<p style="margin-top:10px"><strong>Loại trừ công nợ:</strong> sau khi sửa, cặp này không còn số dư nội bộ nên không có gì để loại trừ.</p>`;
  return `<p style="margin-top:10px"><strong>Bước sau: loại trừ công nợ nội bộ</strong></p><ul class="ds-cau"><li>Sau khi xử lý chênh lệch: ${short(p.thu)} còn phải thu ${fmt(p.ptS)}, ${short(p.tra)} còn phải trả ${fmt(p.ptrS)}.</li><li>Phần khớp ${fmt(k)} vẫn phải loại trừ, như bút toán E09 ở bài Công nợ và vay nội bộ.</li>${du ? `<li>Phần chênh ${fmt(Math.abs(du))} được để lại và đưa vào danh sách chênh lệch giải thích.</li>` : ''}</ul>`
    + GO(`${+p.tk + 200} của ${short(p.tra)}; ${p.tk} của ${short(p.thu)}.`) + table(['Tài khoản', 'Nợ', 'Có'], [[`Nợ ${IC_TK[p.tk][1]} (${short(p.tra)})`, k, 0], [`Có ${IC_TK[p.tk][0]} (${short(p.thu)})`, 0, k]]);
}
const G = D.loi_the_thuong_mai;
// v91 (Ngo Ba Hung 2026-12-08): bang can doi cac cong ty con tai ngay mua, de thay von gop (411) va LNSTCPP (421) tao nen tai san thuan
function ngayMuaCard() {
  const S = D.so_du_ngay_mua, v = (e, ...tk) => tk.reduce((s, a) => s + (S[e][a] || 0), 0);
  const rows = Object.keys(G).map(e => [short(e), benGiu(e), v(e, '111'), v(e, '131'), v(e, '156'), v(e, '211', '214'), v(e, '221', '222', '228'), -v(e, '331'), -v(e, '341'), -v(e, '411'), -v(e, '421'), -v(e, '411', '421')]);
  const c = 'B' in G ? 'B' : Object.keys(G)[0];
  return `<div class="card"><h3>Số dư các công ty con tại ngày mua 31/12/2025</h3><p>Tài sản thuần ở bảng trên lấy từ đây. Có hai cách tính, kết quả phải bằng nhau. Ví dụ ${short(c)}:</p>
    ${(() => { const ts = v(c, '411', '421') * -1, no = -v(c, '331') - v(c, '341'); return buocTinh([
      ['Tính từ tài sản', 'Tổng tài sản trừ nợ phải trả.', `${soVN(ts + no)} − ${soVN(no)} = <b>${soVN(ts)}</b>`],
      ['Tính từ vốn', 'Vốn góp (411) cộng lợi nhuận sau thuế chưa phân phối (421).', `${soVN(-v(c, '411'))} + ${soVN(-v(c, '421'))} = <b>${soVN(ts)}</b>`],
    ]); })()}<p>Trong bảng, nợ phải trả và vốn ghi số dương.</p>
    ${table(['Công ty', 'Bên nắm giữ', 'Tiền', 'Phải thu', 'Hàng tồn kho', 'TSCĐ còn lại', 'Đầu tư', 'Phải trả người bán', 'Vay', 'Vốn góp (411)', 'LNSTCPP (421)', 'Tài sản thuần'], rows)}</div>`;
}
// v91 (Ngo Ba Hung 2026-12-08): so lieu nguon cho bai Hang ton kho noi bo, Co tuc noi bo, NCI (truoc day chi co but toan, khong thay so goc)
const PL_TK = D.tai_khoan.filter(a => a.nhom !== 'BS').map(a => a.ma);
// v103 (Ngo Ba Hung 2026-12-09): ghi ro don vi nao trong tap doan dau tu vao cong ty va ty le
const benGiu = e => `<span style="font-family:var(--sans);white-space:normal;display:block;min-width:120px;text-align:left">${D.so_huu[e].ben_giu.map(h => `${short(h.dv)} ${pcVN(h.ty_le)}`).join(', ')}</span>`;
const tlTapDoan = e => D.so_huu[e].ben_giu.filter(b => CONSOL.includes(b.dv)).reduce((t, b) => t + b.ty_le, 0);
function icSoLieu() {
  const c = D.ic[year];
  return `<div class="card"><h3>Số liệu bán hàng nội bộ năm ${year}</h3><ul><li>Cát Tường bán cho Đại An, biên lãi 20% trên giá bán nội bộ.</li><li>Hàng Đại An còn giữ là hàng mua từ Cát Tường chưa bán ra ngoài tập đoàn, tính theo giá mua của Đại An.</li></ul>
    ${table(['Chỉ tiêu', 'Số tiền'], [['Doanh thu Cát Tường bán cho Đại An', c.sales], ['Giá vốn của Cát Tường', c.cost], ['Lãi gộp nội bộ (20%)', c.sales - c.cost], ['Hàng mua nội bộ Đại An còn giữ đầu kỳ', c.held_open], ['Lãi chưa thực hiện đầu kỳ (20%)', c.held_open * 0.2], ['Hàng mua nội bộ Đại An còn giữ cuối kỳ', c.held_close], ['Lãi chưa thực hiện cuối kỳ (20%)', c.held_close * 0.2]])}
    ${laySo([`<b>Doanh thu nội bộ ${soVN(c.sales)}:</b> doanh thu 511 trên sổ Cát Tường, phần bán cho Đại An (${wpTag('26010', 'E05')}, bút toán E05).`, `<b>Biên lãi 20%:</b> tỷ lệ lãi gộp của bên bán ở ${wpTag('23400.T01')}. Kiểm tra lại: (${soVN(c.sales)} − ${soVN(c.cost)}) / ${soVN(c.sales)} = 20%.`, `<b>Hàng còn giữ cuối kỳ ${soVN(c.held_close)}:</b> phần mua của Cát Tường còn trong 156 trên sổ Đại An (${wpTag('23400.T01')}).${c.held_open ? ` Đầu kỳ ${soVN(c.held_open)} là số cuối năm ${year - 1}.` : ''}`, '<b>Thuế suất 20%:</b> giả định của bộ số mẫu.'])}
    <h4>Tính từng bước</h4>${(() => { const cuoi = laiChuaTH(year), dau = year > YEARS[0] ? laiChuaTH(year - 1) : null; return buocTinh([
      ['Loại doanh thu nội bộ (E05)', 'Doanh thu bán cho Đại An không phải doanh thu của tập đoàn. Loại doanh thu và giá vốn cùng một số.', `Nợ 511: ${soVN(c.sales)}, Có 632: ${soVN(c.sales)}`],
      ['Loại lãi trong hàng còn tồn cuối năm (E07)', `Đại An còn giữ ${soVN(c.held_close)} hàng, trong đó 20% là lãi Cát Tường đã ghi.`, `${soVN(c.held_close)} × 20% = <b>${soVN(cuoi.truoc)}</b>`],
      ['Ghi thuế hoãn lại của khoản lãi đó (E08)', 'Cát Tường đã tính thuế trên khoản lãi này, còn tập đoàn thì chưa có lãi.', `${soVN(cuoi.truoc)} × 20% = <b>${soVN(cuoi.thue)}</b>`],
      ...(dau ? [['Hoàn nhập lãi của hàng tồn đầu năm (E06a, E06b)', `Hàng tồn cuối năm ${year - 1} đã bán ra ngoài trong năm ${year}, nên lãi bị loại năm trước nay được ghi nhận.`, [`Lãi trước thuế: ${soVN(c.held_open)} × 20% = ${soVN(dau.truoc)}`, `Trừ thuế: ${soVN(dau.truoc)} × 20% = ${soVN(dau.thue)}`, `Sau thuế: ${soVN(dau.truoc)} − ${soVN(dau.thue)} = <b>${soVN(dau.sau)}</b>`]]] : []),
      [`Ảnh hưởng tới lợi nhuận sau thuế năm ${year}`, dau ? 'Phần hoàn nhập làm lãi tăng, phần loại cuối năm làm lãi giảm.' : `Năm ${year} là năm đầu nên chỉ có phần giảm.`, dau ? `${soVN(dau.sau)} − (${soVN(cuoi.truoc)} − ${soVN(cuoi.thue)}) = <b>${soAm(dau.sau - cuoi.sau)}</b>` : `−(${soVN(cuoi.truoc)} − ${soVN(cuoi.thue)}) = <b>${soAm(-cuoi.sau)}</b>`],
    ]); })()}</div>`;
}
function coTucSoLieu() {
  const ds = CONSOL.filter(e => e !== 'M' && D.co_tuc[year][e]);
  if (!ds.length) return '';
  const rows = ds.map(e => { const ct = D.co_tuc[year][e], tl = tlTapDoan(e); return [short(e), benGiu(e), ct, pcVN(tl), ct * tl, ct * (1 - tl)]; });
  return `<div class="card"><h3>Cổ tức các công ty con chia năm ${year}</h3><p>Tỷ lệ là phần các đơn vị trong tập đoàn nắm trực tiếp. Phần của tập đoàn loại với doanh thu tài chính bên nhận, phần còn lại giảm NCI.</p>
    ${table(['Công ty', 'Bên nắm giữ (bên nhận cổ tức)', 'Cổ tức chia', 'Tỷ lệ tập đoàn nắm', 'Phần tập đoàn', 'Phần NCI'], [...rows, ['Cộng', '', ...[2, 3, 4, 5].map(i => i === 3 ? '' : rows.reduce((t, r) => t + r[i], 0))]], true)}
    ${laySo([`<b>Cổ tức chia:</b> số từng công ty con đã ghi giảm 421 trên sổ riêng (${wpTag('25100')}). Bộ số mẫu cho sẵn, không có nghị quyết chia cổ tức.`, `<b>Tỷ lệ:</b> ${wpTag('23700.T02')}.`])}
    ${(() => { const e = ds[0], ct = D.co_tuc[year][e], tl = tlTapDoan(e), T = pcVN(tl), N = pcVN(1 - tl), nci = ct * (1 - tl); return `<h4>Ví dụ ${short(e)}: tính từng bước</h4>${buocTinh([
      ['Lấy cổ tức đã chia', 'Ghi đủ 100% vào bên Có 421, để khôi phục lợi nhuận đã chia.', `Có 421: <b>${soVN(ct)}</b>`],
      ['Tính phần của tập đoàn', `Tập đoàn nắm ${T}. Bên nhận đã ghi doanh thu tài chính, nay loại ra.`, `Nợ 515: ${soVN(ct)} × ${T} = <b>${soVN(ct * tl)}</b>`],
      ['Tính phần của cổ đông ngoài', nci > 1e-6 ? `Cổ đông ngoài nắm ${N}.` : 'Tập đoàn nắm 100% nên không có phần này.', nci > 1e-6 ? `Nợ 429: ${soVN(ct)} × ${N} = <b>${soVN(nci)}</b>` : []],
      ['Kiểm tra', 'Tổng Nợ bằng tổng Có.', nci > 1e-6 ? `${soVN(ct * tl)} + ${soVN(nci)} = ${soVN(ct)}` : `${soVN(ct * tl)} = ${soVN(ct)}`],
    ])}`; })()}</div>`;
}
// v117 (Ngo Ba Hung 2026-12-14): bai NCI viet lai theo tung buoc; moi buoc gom [viec can lam, vi sao, phep tinh hoac mang phep tinh]
const buocTinh = ds => `<ol class="buoc">${ds.map(([viec, viSao, tinh]) => `<li><b>${viec}</b>${viSao ? `<p>${viSao}</p>` : ''}${[].concat(tinh || []).map(t => `<p class="tinh">${t}</p>`).join('')}</li>`).join('')}</ol>`;
const soAm = v => so6(v) < 0 ? '−' + soVN(-v) : soVN(v), ngoac = v => so6(v) < 0 ? `(${soAm(v)})` : soAm(v);
const nciGoc = e => D.nci_chi_tiet[year][e] / (1 - D.so_huu[e].bieu_quyet); // LNST dung chia NCI
// Lai chua thuc hien trong ton kho cuoi nam y (E07, E08)
function laiChuaTH(y) {
  const so = id => { const b = (D.but_toan_hop_nhat[y] || []).find(x => x.id === id); return b ? b.dong[0].no : 0; };
  return { truoc: so('E07'), thue: so('E08'), sau: so('E07') - so('E08') };
}
function nciBanNguoc() {
  const c = D.ic[year], l = D.lnst[year].B, g = nciGoc('B'), n = D.nci_chi_tiet[year].B, tl = 1 - D.so_huu.B.bieu_quyet, me = 1 - tl;
  const cuoi = laiChuaTH(year), dau = year > YEARS[0] ? laiChuaTH(year - 1) : null, T = pcVN(tl), M = pcVN(me);
  const ds = [
    ['Tìm phần lãi chưa thực hiện cuối năm', `Cuối năm ${year} Đại An còn giữ ${soVN(c.held_close)} hàng mua của Cát Tường, trong giá đó có 20% là lãi Cát Tường đã ghi. Hàng chưa bán ra ngoài nên với tập đoàn khoản lãi này chưa có (bút toán E07).`, `${soVN(c.held_close)} × 20% = <b>${soVN(cuoi.truoc)}</b>`],
    ['Trừ phần thuế', 'LNST là số sau thuế, nên khoản loại ra cũng phải tính sau thuế (thuế suất 20%, bút toán E08).', [`Thuế: ${soVN(cuoi.truoc)} × 20% = ${soVN(cuoi.thue)}`, `Lãi chưa thực hiện sau thuế: ${soVN(cuoi.truoc)} − ${soVN(cuoi.thue)} = <b>${soVN(cuoi.sau)}</b>`]],
  ];
  if (dau) ds.push([`Cộng lại phần lãi của năm ${year - 1}`, `Hàng tồn cuối năm ${year - 1} đã bán hết ra ngoài trong năm ${year}. Khoản lãi bị loại năm trước nay đã thực hiện, nên tính vào lãi năm ${year}.`, `${soVN(dau.truoc)} − thuế ${soVN(dau.thue)} = <b>${soVN(dau.sau)}</b>`]);
  ds.push(
    ['Tính lại lãi của Cát Tường theo góc nhìn tập đoàn', `Bắt đầu từ LNST trên BCTC riêng${dau ? ', cộng phần lãi năm trước đã thực hiện' : ''}, trừ phần lãi chưa thực hiện cuối năm.`, `${soAm(l)}${dau ? ' + ' + soVN(dau.sau) : ''} − ${soVN(cuoi.sau)} = <b>${soAm(g)}</b>`],
    [`Nhân tỷ lệ của cổ đông ngoài`, `Đại An giữ ${M} Cát Tường, cổ đông ngoài giữ ${T}.`, `${T} × ${ngoac(g)} = <b>${soAm(n)}</b>`]);
  const dong = (ten, v) => [ten, v, v * me, v * tl];
  return `<h4>Cát Tường bán ngược lên Đại An: tính từng bước</h4><p>Cát Tường là công ty con, Đại An là công ty mẹ. Con bán hàng cho mẹ gọi là <b>bán ngược</b>. Lãi bán hàng nằm trên sổ Cát Tường, mà cổ đông ngoài có ${T} Cát Tường. Vì vậy khi loại lãi chưa thực hiện, cổ đông ngoài cũng phải chịu ${T} (TT202 Điều 22, 26).</p>
    ${buocTinh(ds)}
    <p><b>Xem lại trên một bảng:</b> từng dòng đều chia ${M} cho công ty mẹ, ${T} cho NCI.</p>
    ${table(['Cát Tường năm ' + year, 'Tổng', 'Công ty mẹ ' + M, 'NCI ' + T], [dong('LNST trên BCTC riêng', l), ...(dau ? [dong(`Cộng: lãi năm ${year - 1} nay đã thực hiện`, dau.sau)] : []), dong('Trừ: lãi chưa thực hiện cuối năm', -cuoi.sau), dong('LNST dùng chia NCI', g)], true)}
    <p style="margin-top:10px"><b>Đọc kết quả:</b> ${g < 0 ? `sổ riêng Cát Tường lãi ${soVN(l)}, nhưng ${soVN(cuoi.sau)} là lãi của hàng còn nằm trong kho Đại An. Bỏ khoản đó ra thì Cát Tường lỗ ${soVN(-g)}, nên NCI giảm ${soVN(-n)}.` : `lãi được cộng lại (${soVN(dau ? dau.sau : 0)}) lớn hơn lãi phải loại (${soVN(cuoi.sau)}), nên lãi dùng chia NCI cao hơn LNST trên sổ riêng và NCI tăng ${soVN(n)}.`}</p>
    <p><b>Nếu quên điều chỉnh:</b> lấy thẳng ${T} × ${soAm(l)} = ${soAm(tl * l)}, lệch ${soVN(Math.abs(tl * l - n))} so với số đúng ${soAm(n)}.</p>`;
}
// Cot dieu chinh cua cac cong ty con nam giu don vi khac: bo co tuc nhan ve, cong phan lai theo ty le nam giu
function nciDieuChinh() {
  const nam = e => Object.keys(D.so_huu).flatMap(x => D.so_huu[x].ben_giu.filter(h => h.dv === e).map(h => ({ x, tl: h.ty_le })));
  const rows = Object.keys(D.nci_chi_tiet[year]).flatMap(e => nam(e).map(h => {
    const lai = D.lnst[year][h.x], ct = D.co_tuc[year][h.x] || 0;
    return [short(e), `${pcVN(h.tl)} ${short(h.x)}`, `${pcVN(h.tl)} × ${soVN(lai)} = ${soVN(h.tl * lai)}`, ct ? `${pcVN(h.tl)} × ${soVN(ct)} = ${soVN(h.tl * ct)}` : 'Không có', h.tl * (lai - ct)];
  }));
  return rows.length ? `<h4>Cột Điều chỉnh của các công ty khác</h4><p>Công ty con nào có nắm cổ phần ở đơn vị khác thì lãi của nó phải gồm phần lãi ở đơn vị đó:</p><ul><li><b>Cộng</b> phần lãi theo tỷ lệ nắm giữ.</li><li><b>Trừ</b> cổ tức đã nhận, vì cổ tức cũng lấy từ khoản lãi đó, để lại là tính hai lần.</li></ul>${table(['Công ty', 'Đang nắm', 'Cộng phần lãi', 'Trừ cổ tức nhận', 'Điều chỉnh'], rows)}<p style="margin-top:10px">Công ty không có trong bảng (trừ Cát Tường đã tính ở trên) thì không có điều chỉnh.</p>` : '';
}
function nciHaiTang() {
  const n = D.nci_chi_tiet[year];
  return Object.keys(n).filter(e => Math.abs(D.so_huu[e].bieu_quyet - D.so_huu[e].loi_ich) > 1e-6).map(e => {
    const g = nciGoc(e), tt = 1 - D.so_huu[e].bieu_quyet, li = 1 - D.so_huu[e].loi_ich, h = D.so_huu[e].ben_giu.find(b => b.dv !== 'M' && n[b.dv] !== undefined);
    const nt = 1 - D.so_huu[h.dv].bieu_quyet, qua = h.ty_le * g, them = nt * qua, A = short(e), B = short(h.dv);
    return `<h4>${A}: vì sao dòng ${A} nhân ${pcVN(tt)} mà không nhân ${pcVN(li)}</h4><p>Cổ đông ngoài hưởng lãi ${A} theo hai đường. Bảng trên ghi mỗi đường ở một dòng, nên dòng ${A} chỉ có đường thứ nhất (TT202 Điều 22).</p>
      ${buocTinh([
        [`Đường trực tiếp, nằm ở dòng ${A}`, `Cổ đông ngoài giữ thẳng ${pcVN(tt)} ${A}.`, `${pcVN(tt)} × ${soVN(g)} = <b>${soVN(n[e])}</b>`],
        [`Phần lãi ${A} đi vào ${B}`, `${B} giữ ${pcVN(h.ty_le)} ${A}, nên lãi của ${B} được cộng thêm phần này.`, `${pcVN(h.ty_le)} × ${soVN(g)} = ${soVN(qua)}`],
        [`Đường gián tiếp, nằm trong dòng ${B}`, `Cổ đông ngoài giữ ${pcVN(nt)} ${B}, nên hưởng ${pcVN(nt)} của phần vừa cộng.`, `${pcVN(nt)} × ${soVN(qua)} = <b>${soVN(them)}</b>`],
        ['Cộng hai đường rồi đối chiếu', `Kết quả phải bằng tổng tỷ lệ ${pcVN(li)} nhân lãi ${A}. Các số hiện đã làm tròn 2 chữ số, phép cộng tính trên số đầy đủ.`, [`${soVN(n[e])} + ${soVN(them)} = <b>${soVN(n[e] + them)}</b>`, `${pcVN(li)} × ${soVN(g)} = ${soVN(li * g)}, khớp`]],
      ])}<p>Nếu dòng ${A} nhân luôn ${pcVN(li)} thì phần ${soVN(them)} bị tính hai lần, vì nó đã nằm trong dòng ${B}.</p>`;
  }).join('');
}
function nciSoLieu() {
  const tb = D.tb[year], n = D.nci_chi_tiet[year];
  const rows = Object.keys(n).map(e => [short(e), benGiu(e), -['411', '421', ...PL_TK].reduce((t, a) => t + (tb[e][a] || 0), 0), D.lnst[year][e], nciGoc(e) - D.lnst[year][e], nciGoc(e), pcVN(1 - D.so_huu[e].bieu_quyet), n[e]]);
  const vd = 'C', gv = nciGoc(vd), tv = 1 - D.so_huu[vd].bieu_quyet;
  return `<div class="card"><h3>Số liệu từng công ty con năm ${year}</h3><p>Đọc mỗi dòng từ trái sang phải:</p><ul><li><b>Bên nắm giữ:</b> đơn vị trong tập đoàn đầu tư trực tiếp và tỷ lệ. Phần còn lại là cổ đông ngoài.</li><li><b>Vốn chủ cuối kỳ:</b> vốn góp + LNSTCPP + lãi năm nay, theo BCTC riêng.</li><li><b>LNST dùng chia NCI</b> = LNST năm + Điều chỉnh.</li><li><b>Phần NCI trong lãi</b> = LNST dùng chia NCI × Tỷ lệ NCI trực tiếp.</li></ul><p>Ví dụ dòng ${short(vd)}: ${soVN(D.lnst[year][vd])} + ${soVN(gv - D.lnst[year][vd])} = ${soVN(gv)}; ${soVN(gv)} × ${pcVN(tv)} = ${soVN(n[vd])}.</p>
    ${table(['Công ty', 'Bên nắm giữ', 'Vốn chủ cuối kỳ', 'LNST năm', 'Điều chỉnh', 'LNST dùng chia NCI', 'Tỷ lệ NCI trực tiếp', 'Phần NCI trong lãi'], [...rows, ['Cộng', '', '', '', '', '', '', rows.reduce((t, r) => t + r[7], 0)]], true)}${laySo(['<b>Vốn chủ, LNST năm:</b> BCTC riêng của từng công ty con, là số ở bài Cộng ngang.', '<b>Điều chỉnh:</b> tính từng bước ngay dưới đây.'])}${nciBanNguoc()}${nciDieuChinh()}${nciHaiTang()}</div>`;
}
// V25: bang tom tat bo du lieu mau
const ASSET_AC = ['111', '113', '131', '138', '156', '1283NB', '211', '214', '221', '222', '243', '279'];
const PL_AC = D.tai_khoan.filter(a => a.nhom === 'PL' && a.ma !== 'NCI').map(a => a.ma);
const keyNums = b => [-b['511'], -PL_AC.reduce((t, a) => t + b[a], 0), ASSET_AC.reduce((t, a) => t + b[a], 0)];
const entrySum = (y, ids) => D.but_toan_hop_nhat[y].filter(e => idIn(e.id, ids)).reduce((t, e) => t + e.dong.reduce((u, l) => u + l.no, 0), 0);
function overview() {
  const tb = D.tb[year], num = e => keyNums(tb[e]), sum = [0, 1, 2].map(i => CONSOL.reduce((t, e) => t + num(e)[i], 0));
  const YS = YEARS.filter(y => moNam27() || y === 2026);
  const per = (label, f) => [label, ...YS.map(f)];
  
  return `<div class="card" data-ghi="tomtat"><h3>Tóm tắt bộ dữ liệu năm ${year}</h3>
    <p>Đây là số liệu giả lập, đơn vị triệu VND, ${moNam27() ? 'gồm hai năm ' + YEARS.join(' và ') : 'bắt đầu với năm 2026; năm 2027 mở sau khi chốt số'}. Hợp nhất nhỏ hơn cộng ngang vì đã loại các quan hệ nội bộ.</p>
    ${table(['Đơn vị', 'Doanh thu', 'Lợi nhuận sau thuế', 'Tổng tài sản'], [...CONSOL.map(e => [short(e), ...num(e)]), ['Cộng ngang', ...sum], ['Hợp nhất', ...keyNums(D.hop_nhat[year])]], true)}
    <h3 style="margin-top:14px">Công ty liên kết, không nằm trong cộng ngang</h3>${table(['Đơn vị', 'Doanh thu', 'Lợi nhuận sau thuế', 'Tổng tài sản', 'Tỷ lệ'], ASSOC.map(e => [short(e), ...num(e), pcVN(D.lien_ket[e].ty_le)]))}<p style="margin-top:10px">Tập đoàn chỉ ghi phần lãi theo tỷ lệ sở hữu của từng công ty liên kết.</p></div>
    <div class="card" data-ghi="quanhe"><h3>Quan hệ nội bộ cần xử lý</h3>
    ${table(['Nội dung', ...YS.map(String)], [
      per('Doanh thu bán hàng nội bộ', y => entrySum(y, ['E05'])),
      per('Lãi chưa thực hiện trong tồn kho cuối năm', y => entrySum(y, ['E07'])),
      per('Phải thu nội bộ cuối năm', y => D.cong_no_noi_bo[y].chi_tiet.reduce((t, x) => t + x.phai_thu, 0)),
      per('Chênh lệch công nợ nội bộ', y => D.cong_no_noi_bo[y].chenh_lech),
      per('Vay nội bộ', y => entrySum(y, ['E10'])),
      per('Lãi vay nội bộ', y => entrySum(y, ['E11'])),
      per('Cổ tức trong tập đoàn và từ Đức Thành', y => entrySum(y, ['E12', 'E13', 'E14', 'E17'])),
      per('Lợi thế thương mại còn lại', y => D.hop_nhat[y]['279']),
      per('Lợi ích cổ đông không kiểm soát cuối năm', y => -D.hop_nhat[y]['429']),
      per('Số bút toán hợp nhất', y => D.but_toan_hop_nhat[y].length + ' bút toán')])}</div>
    `;
}
const PLL_LOI_ICH = { 'Đại An': 1, 'Bảo Tín': 1, 'Cát Tường': .7, 'Đông Hải': .6 };
const CON = 'Công ty con', LK = 'Liên kết', DTK = 'Đầu tư khác';
const PLL = [
  { dt: 'Thiên Nga', dv: 'Đại An', tl: .3, ghi: LK, gt: 300 }, { dt: 'Thiên Nga', dv: 'Cát Tường', tl: .25, ghi: LK, gt: 250 },
  { dt: 'Hưng Thịnh', dv: 'Đại An', tl: .6, ghi: CON, gt: 600 }, { dt: 'Hưng Thịnh', dv: 'Bảo Tín', tl: .1, ghi: DTK, gt: 100 },
  { dt: 'Thủy Tiên', dv: 'Bảo Tín', tl: .15, ghi: DTK, gt: 150 }, { dt: 'Thủy Tiên', dv: 'Đông Hải', tl: .1, ghi: DTK, gt: 100 },
  { dt: 'Phúc Lâm', dv: 'Cát Tường', tl: .12, ghi: DTK, gt: 120 },
  { dt: 'Phượng Hoàng', dv: 'Đông Hải', tl: .55, ghi: CON, gt: 550 },
  { dt: 'Thiên Mã', dv: 'Đại An', tl: .45, ghi: LK, gt: 450, hs: 'Hồ sơ: có quyền bổ nhiệm đa số HĐQT', ep: CON },
  { dt: 'Ngự Phu', dv: 'Cát Tường', tl: .3, ghi: LK, gt: 300, hs: 'Hồ sơ: không có ảnh hưởng đáng kể', ep: DTK },
];
const pllSau = (x, g) => { if (x.ep) return x.ep; const b = g.reduce((a, y) => a + y.tl, 0); return b > .5 ? CON : b >= .2 ? LK : DTK; };
const pllBut = x => {
  const name = { [LK]: '222 – Đầu tư liên kết', [DTK]: '228 – Đầu tư khác', 221: '221 – Đầu tư công ty con', 429: '429 – Lợi ích cổ đông không kiểm soát' };
  if (x.sau === CON) { /* v120 (Ngo Ba Hung 2026-12-14): chia theo loi ich cua Dai An tai don vi nam, TT202 Dieu 42, 45 */ const me = Math.round(x.gt * PLL_LOI_ICH[x.dv] * 100) / 100; return [[name[221], name[x.ghi], me], [name[429], name[x.ghi], x.gt - me]].filter(r => r[2]); }
  return [[name[x.sau], name[x.ghi], x.gt]];
};
function groupTree() {
  const SH = D.so_huu, pc = pcVN; // v62
  const isAs = e => ASSOC.includes(e), first = e => SH[e].ben_giu[0].dv;
  const nm = e => short(e);
  const row = (e, holder, last) => {
    const h = SH[e].ben_giu.find(x => x.dv === holder), cross = first(e) !== holder, wd = Math.max(1, Math.round(h.ty_le * 5));
    const kids = Object.keys(SH).filter(k => SH[k].ben_giu.some(x => x.dv === e));
    const cls = (cross ? ' gt-x' : isAs(e) ? ' gt-as' : '') + (last ? ' last' : '');
    const multi = SH[e].ben_giu.length > 1;
    const right = cross ? `Đầu tư chéo, ghi đầu tư khác` : multi ? `Biểu quyết ${pc(SH[e].bieu_quyet)}, lợi ích ${pc(SH[e].loi_ich)}` : `Biểu quyết ${pc(SH[e].bieu_quyet)}, lợi ích ${pc(SH[e].loi_ich)}`;
    return `<div class="gt-b${cls}" style="--w:${wd}px"><span class="gt-pct">${pc(h.ty_le)}</span><div class="gt-n"><div class="gt-h"><strong>${nm(e)}</strong>${lv(e)}<span>${right}</span></div>${cross ? '' : `<div class="gt-bar"><i style="width:${SH[e].bieu_quyet * 100}%"></i></div>`}</div>
      ${cross ? '' : `<div class="gt-sub">${kids.map((k, i) => row(k, e, i === kids.length - 1)).join('')}</div>`}</div>`;
  };
  const top = Object.keys(SH).filter(e => first(e) === 'M');
  const subs = top.filter(e => !isAs(e)), as = top.filter(isAs);
  const crossRows = Object.keys(SH).filter(e => SH[e].ben_giu.length > 1).map(e => {
    const b = SH[e].ben_giu, loai = isAs(e) ? 'Liên kết' : 'Công ty con';
    const li = b.map(x => { const hi = x.dv === 'M' ? 1 : SH[x.dv].loi_ich; return hi === 1 ? pc(x.ty_le) : `${pc(hi)} × ${pc(x.ty_le)}`; }).join(' + ');
    return [nm(e), b.map(x => `${nm(x.dv)} ${pc(x.ty_le)} (TK ${x.tk})`).join(', '), pc(SH[e].bieu_quyet), `${li} = ${pc(SH[e].loi_ich)}`, loai];
  });
  return `<div class="gt-root"><strong>Tập đoàn Đại An</strong><small>Công ty mẹ · ${D.linh_vuc ? D.linh_vuc.M : ''}</small></div><div class="gt-stem"></div>
    <div class="gt-groups"><div><h3>Công ty con <small>Đường liền: hợp nhất toàn bộ</small></h3>${subs.map((e, i) => row(e, 'M', i === subs.length - 1)).join('')}</div>
    <div><h3>Công ty liên kết <small>Đường đứt xanh: phương pháp vốn chủ, không cộng ngang</small></h3>${as.map((e, i) => row(e, 'M', i === as.length - 1)).join('')}</div></div>
    <h4>Cách đọc sơ đồ</h4><ul><li><b>Số trên đường:</b> tỷ lệ đơn vị đó trực tiếp nắm. Đường càng đậm thì tỷ lệ càng cao.</li><li><b>Thanh trong ô:</b> tổng biểu quyết của tập đoàn.</li><li><b>Ô đỏ, đường đứt:</b> đầu tư chéo, tức một đơn vị khác trong tập đoàn cũng nắm cùng công ty đó.</li></ul>
    <h3 style="margin-top:14px">Các khoản đầu tư chéo</h3>${table(['Công ty', 'Đơn vị nắm và tài khoản đang ghi', 'Tổng biểu quyết', 'Lợi ích của Đại An', 'Trên tập đoàn'], crossRows)}
    <ul style="margin-top:10px"><li><b>Biểu quyết</b> là phép cộng.</li><li><b>Lợi ích</b> nhân theo chuỗi.</li><li>Khoản nào đang ghi 228 thì được phân loại lại ở bài Đầu tư và LTTM, rồi tính NCI theo chuỗi ở bài NCI.</li><li>Chi tiết cách làm ở bài Tính tỷ lệ và phân loại lại.</li></ul>`;
}
const pl1 = {};
const seen = new Set();
const basicEnd = () => LESSONS.findIndex(l => l.t === BASIC_LAST);
const seenKey = (i, y) => i > 0 && i <= basicEnd() ? y + '-' + i : String(i);
const needKeys = () => LESSONS.flatMap((l, i) => i > 0 && i <= basicEnd() ? YEARS.map(y => seenKey(i, y)) : [seenKey(i)]);
const allDone = () => chot && needKeys().every(k => seen.has(k));
const moNam27 = () => chot || laAdmin(), moBai1 = () => pl1Done() || laAdmin(); // v116 (Ngo Ba Hung 2026-12-14): admin xem duoc het, khong can lam bai
function excelBox() {
  if (allDone() || laAdmin()) return `<div class="card"><h3>File Excel luyện tập</h3><p>Tự làm lại toàn bộ trên Excel: phân loại 17 công ty, ghi bút toán hợp nhất năm 2026 rồi năm 2027, có cột kiểm tra và sheet đáp án. Đơn vị: triệu VND.</p><a class="btn" href="Luyen-tap-co-ban_V7.xlsx" download>Tải file Excel luyện tập</a></div>`;
  const be = basicEnd(), cnt = y => LESSONS.filter((l, i) => i > 0 && i <= be && seen.has(seenKey(i, y))).length;
  const other = LESSONS.filter((l, i) => (i === 0 || i > be) && seen.has(seenKey(i))).length;
  return `<div class="card"><h3>File Excel luyện tập</h3><p>File gồm cả năm 2026 và năm 2027, nên chỉ mở khi bạn học xong tất cả bài và làm phần cơ bản đủ hai năm.</p>
    ${table(['Phần', 'Số bài đã mở'], [['Bài 2 đến bài ' + (be + 1) + ', năm 2026', cnt(2026) + '/' + be + ' bài'], ['Bài 2 đến bài ' + (be + 1) + ', năm 2027' + (chot ? '' : ' (chưa chốt số 2026)'), cnt(2027) + '/' + be + ' bài'], ['Bài 1 và các bài nâng cao, chuyên đề', other + '/' + (LESSONS.length - be) + ' bài']])}</div>`;
}

const PL_OPT = ['Công ty con', 'Liên kết', 'Đầu tư khác'];
const plKeys = () => Object.keys(D.so_huu);
const plRight = e => CONSOL.includes(e) ? 'Công ty con' : 'Liên kết';
const pl1Done = () => plKeys().every(e => pl1[e] === plRight(e));
const pc1 = pcVN; // v62
// Sua boi Ngo Ba Hung - Ngay: 2026-11-11 (V37): tinh ty le so huu truoc, roi xet bieu quyet
const plBy = v => v > .5 ? 'Công ty con' : v >= .2 ? 'Liên kết' : 'Đầu tư khác';
function plWhy(e) {
  const SH = D.so_huu, b = SH[e].ben_giu, bq = SH[e].bieu_quyet, li = SH[e].loi_ich, r = plRight(e);
  const liParts = b.map(x => x.dv === 'M' ? pc1(x.ty_le) : `${pc1(SH[x.dv].loi_ich)} × ${pc1(x.ty_le)}`).join(' + ');
  const liNote = b.filter(x => x.dv !== 'M').map(x => `Đại An sở hữu ${pc1(SH[x.dv].loi_ich)} ${short(x.dv)}, ${short(x.dv)} nắm ${pc1(x.ty_le)} ${short(e)}`).join('; ');
  const bqParts = b.map(x => `${short(x.dv)} ${pc1(x.ty_le)}`).join(' + ');
  const so = plBy(li), theoBq = plBy(bq);
  const buoc1 = `<b>Bước 1.</b> Tỷ lệ sở hữu của Đại An: ${liParts === pc1(li) ? '' : liParts + ' = '}${pc1(li)}${liNote ? ' (' + liNote + ')' : ''}. Xét riêng sở hữu thì là ${so.toLowerCase()}.`;
  const buoc2 = bq === li ? `<b>Bước 2.</b> Biểu quyết cũng là ${pc1(bq)}, không khác sở hữu.`
    : `<b>Bước 2.</b> Biểu quyết của tập đoàn: ${bqParts} = ${pc1(bq)}, cao hơn sở hữu vì phần do công ty con nắm được tính đủ, không nhân tỷ lệ. ${theoBq === so ? 'Biểu quyết không vượt sang ngưỡng khác nên giữ phân loại.' : 'Biểu quyết vượt ngưỡng nên phân loại lại thành ' + theoBq.toLowerCase() + '.'}`;
  const alone = b.length > 1 && b[0].dv === 'M' && b[0].ty_le < .2 ? `<b>Lưu ý:</b> riêng Đại An nắm trực tiếp chỉ ${pc1(b[0].ty_le)}, nếu chỉ nhìn phần trực tiếp sẽ nhầm là đầu tư khác.` : '';
  return `<br>${[buoc1, buoc2, alone].filter(Boolean).join('<br>')}<br><b>Đáp án:</b> ${r.toLowerCase()}.`;
}
const plRule = () => `<div class="card" data-ghi="cachpl"><h3>Cách phân loại: tính sở hữu trước, rồi xét biểu quyết</h3>
  ${table(['Bước', 'Tính gì', 'Cách tính'], [
    ['1', 'Tỷ lệ sở hữu (lợi ích) của Đại An', 'Phần Đại An nắm trực tiếp, cộng với tích theo chuỗi: sở hữu của Đại An tại đơn vị trung gian × tỷ lệ đơn vị trung gian nắm. Gián tiếp là nhân, không cộng thẳng.'],
    ['2', 'Phân loại sơ bộ theo sở hữu', 'Trên 50% công ty con, từ 20% đến 50% liên kết, dưới 20% đầu tư khác.'],
    ['3', 'Tỷ lệ biểu quyết của tập đoàn', 'Cộng đủ phần của Đại An và của các công ty con mà Đại An kiểm soát, không nhân tỷ lệ, vì Đại An quyết định cách công ty con bỏ phiếu.'],
    ['4', 'Phân loại cuối cùng', 'Nếu biểu quyết cao hơn sở hữu và vượt sang ngưỡng khác thì phân loại lại theo biểu quyết. Sở hữu vẫn dùng để chia lãi và tính NCI.']])}
  <h4>Ví dụ: Hải Đăng</h4><p>Đại An nắm 15% Hải Đăng và sở hữu 70% Cát Tường. Cát Tường nắm 40% Hải Đăng.</p>
  ${buocTinh([
    ['Tính sở hữu của Đại An', 'Phần qua Cát Tường phải nhân 70%.', '15% + 70% × 40% = <b>43%</b>'],
    ['Xếp loại sơ bộ', '43% nằm trong khoảng 20% đến 50%, xét riêng sở hữu thì là liên kết.'],
    ['Tính biểu quyết', 'Cộng nguyên phần Cát Tường nắm.', '15% + 40% = <b>55%</b>'],
    ['Phân loại cuối cùng', '55% vượt 50% nên Hải Đăng là công ty con.'],
    ['Tính NCI', 'NCI tính theo sở hữu, không theo biểu quyết.', '100% − 43% = <b>57%</b>'],
  ])}
  <h4>Các trường hợp khác biểu quyết cao hơn sở hữu</h4><p>Phải có hồ sơ chứng minh:</p>
  <ul>
    <li>Cổ đông khác giữ cổ phiếu ưu đãi không có quyền biểu quyết, hoặc công ty có cổ phiếu quỹ.</li>
    <li>Thỏa thuận với cổ đông khác: được ủy quyền biểu quyết, được bổ nhiệm đa số thành viên Hội đồng quản trị.</li>
    <li>Điều lệ cho Đại An quyền chi phối chính sách tài chính và hoạt động dù sở hữu không quá 50%.</li>
  </ul>
  <p>Ngược lại, sở hữu trên 50% mà có hồ sơ chứng minh không kiểm soát thì cũng không phải công ty con.</p></div>`;
//--- Ket thuc sua Ngo Ba Hung 2026-11-11 (V37) ---*
function plainTree() {
  const SH = D.so_huu, kids = h => plKeys().filter(k => SH[k].ben_giu.some(x => x.dv === h));
  const row = (e, h, last) => { const t = SH[e].ben_giu.find(x => x.dv === h).ty_le, k = kids(e);
    return `<div class="gt-b${last ? ' last' : ''}" style="--w:${Math.max(1, Math.round(t * 5))}px"><span class="gt-pct">${pc1(t)}</span><div class="gt-n"><div class="gt-h"><strong>${short(e)}</strong>${lv(e)}<span>${short(h)} nắm ${pc1(t)}</span></div></div>${k.length ? `<div class="gt-sub">${k.map((c, i) => row(c, e, i === k.length - 1)).join('')}</div>` : ''}</div>`; };
  const top = kids('M');
  return `<div class="gt-root"><strong>Tập đoàn Đại An</strong><small>Công ty mẹ · ${D.linh_vuc ? D.linh_vuc.M : ''}</small></div><div class="gt-stem"></div><div style="border-top:3px solid var(--ink);padding-top:16px">${top.map((e, i) => row(e, 'M', i === top.length - 1)).join('')}</div>
    <p style="margin-top:10px">Số trên đường là tỷ lệ biểu quyết đơn vị đó nắm trực tiếp. Một công ty có thể xuất hiện hai lần nếu hai đơn vị trong tập đoàn cùng nắm.</p>`;
}
function plExercise() {
  const n = plKeys().filter(e => pl1[e] === plRight(e)).length;
  return plRule() + `<div class="card" data-ghi="tupl"><h2>Tự phân loại trước</h2><p>Dựa vào sơ đồ, chọn phân loại trên tập đoàn cho từng công ty. Chọn sai sẽ hiện giải thích, chọn lại cho đúng. Đúng hết ${plKeys().length} công ty thì mở được bài tiếp theo.</p>
    <div class="status ${n === plKeys().length ? 'ok' : 'warn'}" role="status">Đã đúng ${n}/${plKeys().length}.</div>
    ${plKeys().map(e => { const a = pl1[e], ok = a === plRight(e);
      return `<div class="pl-row"><strong>${short(e)}</strong>${lv(e)}${PL_OPT.map(o => `<button type="button" class="mcq-o" data-pl="${e}" data-plo="${o}" aria-pressed="${a === o}">${o}</button>`).join('')}
        <div role="status">${a === undefined ? '' : ok ? `<span class="fb ok">Đúng. ${plWhy(e)}</span>` : `<span class="fb no">Chưa đúng. ${plWhy(e)}<br>Hãy chọn lại.</span>`}</div></div>`; }).join('')}</div>`;
}
const BASIC_LAST = 'Báo cáo hợp nhất';
function yearBanner() {
  if (lesson === 0 || lesson > LESSONS.findIndex(l => l.t === BASIC_LAST)) return '';
  return `<div class="flow">${year === 2026 ? '<strong>Bước 1 của 2: năm 2026.</strong> Làm đến bài 11 để ra số cuối cùng và chốt số.' : '<strong>Bước 2 của 2: năm 2027.</strong> Đầu kỳ lấy từ số đã chốt 31/12/2026.'}</div>`;
}
const entryAmt = (y, id, tk) => D.but_toan_hop_nhat[y].filter(e => e.id === id || e.id.startsWith(id + '.')).reduce((s, e) => s + e.dong.filter(l => l.tk === tk).reduce((a, l) => a + l.no - l.co, 0), 0);
function bridgeRows() {
  const v24 = D.bien_dong_von[2026], v25 = D.bien_dong_von[2027], h = D.hop_nhat[2026];
  const sumGoc = o => Object.values(o).reduce((a, x) => a + (x.lttm !== undefined ? x.lttm : 0), 0);
  const goc = Object.values(D.lien_ket).reduce((a, x) => a + x.gia_goc, 0);
  return [
    ['Vốn góp', v24['Vốn góp'][3], v25['Vốn góp'][0], 'Không đổi'],
    ['Lợi nhuận chưa phân phối', v24.LNCPP[3], v25.LNCPP[0], 'Số cuối 2026 là đầu kỳ 2027'],
    ['Lợi ích cổ đông không kiểm soát', v24.NCI[3], v25.NCI[0], 'E01 đến E03 và E15a'],
    ['Lợi thế thương mại còn lại', h['279'], sumGoc(D.loi_the_thuong_mai) + entryAmt(2027, 'E04a', '279'), 'E04a ghi lại phần đã phân bổ'],
    ['Đầu tư vào công ty liên kết', h['222'], goc + entryAmt(2027, 'E16a', '222'), 'E16a ghi lại phần lãi lũy kế'],
    ['Lãi chưa thực hiện trong tồn kho', entryAmt(2026, 'E07', '632'), -entryAmt(2027, 'E06a', '632'), 'E06a hoàn nhập khi hàng bán ra ngoài'],
    ['Thuế hoãn lại của khoản lãi đó', -entryAmt(2026, 'E08', '821'), entryAmt(2027, 'E06b', '821'), 'E06b hoàn nhập'],
  ];
}
function mangSangHtml() {
  const bt = entries().filter(gocMangSang);
  const anh421 = e => e.dong.reduce((s, l) => s + (l.tk === '421' ? l.co - l.no : 0), 0);
  const tong = bt.reduce((s, e) => s + anh421(e), 0), ct = D.co_tuc[year];
  // 421 dau nam tren so = so du truoc ket chuyen + co tuc da chia trong nam
  const dauSo = D.hop_nhat_dv.reduce((s, u) => s - (D.tb[year][u]['421'] || 0) + (ct[u] || 0), 0);
  const ngayMua = entries().filter(e => /^E0[1-3](\.|$)/.test(e.id)).reduce((s, e) => s + anh421(e), 0);
  return `<h4>Từng bút toán mang sang</h4><p>E06a, E06b có vế 632 và 821 thay cho 156 và 243, vì hàng tồn cuối năm ${year - 1} đã bán ra ngoài trong năm ${year}.</p><p>Cột cuối là ảnh hưởng lên 421 đầu kỳ: số trong ngoặc là làm giảm.</p>`
    + table([`Bút toán năm ${year} và gốc năm ${year - 1}`, 'Ảnh hưởng 421'], [...bt.map(e => { const g = gocMangSang(e), lk = /^E16/.test(e.id) ? ' ' + e.tieu_de.replace(/^Phương pháp vốn chủ (.+): .*/, '($1)') : ''; return [`<b>${e.id}</b>${lk}: ${noCo(e)}<br>Gốc ${g.id}: ${noCo(g)}`, anh421(e)]; }), ['Cộng', tong]], true)
    + `<h4>Kiểm tra: 421 đầu kỳ có bằng số đã chốt không</h4>`
    + table(['Bước', 'Số tiền'], [[`421 đầu năm ${year} trên sổ Đại An và 11 công ty con, cộng lại`, dauSo], ['Loại 421 có từ trước ngày mua (E01, E02)', ngayMua], ['Các bút toán mang sang ở bảng trên', tong], [`421 hợp nhất đầu năm ${year}, bằng số chốt 31/12/${year - 1}`, dauSo + ngayMua + tong]], true)
    + `<h4>Bút toán năm ${year - 1} không cần mang sang</h4><ul><li><b>Doanh thu, chi phí nội bộ (E05, E11, E20, E21):</b> hai vế cùng nằm trong kết quả kinh doanh và bằng nhau, nên lãi năm ${year - 1} không đổi.</li><li><b>Công nợ, vay, tiền gửi nội bộ (E09, E10, E18, E19):</b> chỉ bù trừ số dư cuối năm. Năm ${year} bù trừ theo số dư 31/12/${year}.</li><li><b>Cổ tức Bảo Tín (E12):</b> 421 của Đại An tăng, 421 của Bảo Tín giảm cùng số. Cộng ngang lại thì tự hết.</li></ul>`;
}
// Tach tung so tong nam nay: phan mang sang tu nam truoc va phan con lai
function tachMangSang() {
  const h = D.hop_nhat[year], bt = entries().filter(gocMangSang), v = D.bien_dong_von[year].LNCPP;
  const ms = tk => dauTk(tk) * bt.reduce((s, e) => s + e.dong.reduce((a, l) => a + (l.tk === tk ? l.no - l.co : 0), 0), 0);
  const x = (tk, ...ids) => dauTk(tk) * ids.reduce((s, id) => s + entryAmt(year, id, tk), 0);
  const cn = tk => dauTk(tk) * D.hop_nhat_dv.reduce((s, u) => s + (D.tb[year][u][tk] || 0), 0);
  const lnst = v[1] + h.NCI, lai = -(ms('632') + ms('821'));
  return { ms, x, cn, lai, h, v, tom: [
    ['Lợi thế thương mại (279)', ms('279'), h['279']],
    ['Đầu tư vào công ty liên kết (222)', ms('222'), h['222']],
    ['Lợi ích cổ đông không kiểm soát (429)', ms('429'), -h['429']],
    ['Lợi nhuận chưa phân phối đầu năm (421)', ms('421'), v[0]],
    ['Giá vốn hàng bán (632)', ms('632'), h['632']],
    ['Chi phí thuế (821)', ms('821'), h['821']],
    ['Lợi nhuận sau thuế', lai, lnst],
  ] };
}
const tomMangSang = () => `<p>Số tổng năm ${year} <b>đã gồm</b> phần mang sang từ ${year - 1}, không cộng thêm lần nữa. Số trong ngoặc là làm giảm.</p>` + table(['Chỉ tiêu', 'Mang sang', `Tổng ${year}`], tachMangSang().tom);
function chiTietMangSang() {
  const { ms, x, cn, lai, h, v } = tachMangSang(), p = year - 1, dong = ds => ds.filter(r => so6(r[1]));
  const bang = (ten, ds, cuoi, tong) => table([ten, 'Số tiền'], [...dong(ds), [cuoi, tong]], true) + '<br>';
  const M = id => `<b>Mang sang từ ${p}: ${id}</b>`, nciB = 1 - D.so_huu.B.bieu_quyet;
  return `<h4>Số tổng ${year} đã gồm bao nhiêu phần mang sang</h4>${tomMangSang()}
  <h4>Cộng từng dòng ra số tổng ${year}</h4>`
    + bang('Lợi thế thương mại (279)', [['LTTM ngày mua, lặp lại (E02, E03)', x('279', 'E02', 'E03')], [M('E04a'), ms('279')], [`Phân bổ của năm ${year} (E04)`, x('279', 'E04')]], `Số tổng 31/12/${year}`, h['279'])
    + bang('Đầu tư vào công ty liên kết (222)', [['Giá gốc trên sổ các đơn vị', cn('222')], ['Phân loại lại từ 228, lặp lại (E00)', x('222', 'E00')], [M('E16a'), ms('222')], [`Phần lãi của năm ${year} (E16)`, x('222', 'E16')], [`Cổ tức của năm ${year} (E17)`, x('222', 'E17')]], `Số tổng 31/12/${year}`, h['222'])
    + bang('Lợi ích cổ đông không kiểm soát (429)', [['NCI ngày mua, lặp lại (E02, E03)', x('429', 'E02', 'E03')], [M('E15a'), ms('429')], [`Phần lãi của năm ${year} (E15)`, x('429', 'E15')], [`Cổ tức của năm ${year} (E13, E14)`, x('429', 'E13', 'E14')]], `Số tổng 31/12/${year}`, -h['429'])
    + bang('Lợi nhuận chưa phân phối (421)', [['Đầu năm, trước bút toán mang sang', v[0] - ms('421')], [M('E04a, E06a, E06b, E15a, E16a'), ms('421')], [`Lãi năm ${year} của cổ đông công ty mẹ`, v[1]], [`Cổ tức Đại An chia năm ${year}`, v[2]]], `Số trên báo cáo 31/12/${year}`, v[3])
    + bang('Giá vốn hàng bán (632)', [['Cộng sổ các đơn vị', cn('632')], [M('E06a'), ms('632')], [`Loại giá vốn nội bộ năm ${year} (E05)`, x('632', 'E05')], [`Lãi trong tồn kho cuối năm ${year} (E07)`, x('632', 'E07')], [`Lãi tiền gửi nội bộ năm ${year} (E20)`, x('632', 'E20')]], `Số tổng năm ${year}`, h['632'])
    + bang('Chi phí thuế (821)', [['Cộng sổ các đơn vị', cn('821')], [M('E06b'), ms('821')], [`Thuế hoãn lại năm ${year} (E08)`, x('821', 'E08')]], `Số tổng năm ${year}`, h['821'])
    + `<ul><li><b>Lãi năm ${year}:</b> E06a giảm giá vốn ${soVN(-ms('632'))}, E06b tăng thuế ${soVN(ms('821'))}, nên lãi sau thuế tăng ${soVN(lai)}. Trong đó ${pcVN(nciB)} là ${soVN(nciB * lai)} thuộc cổ đông ngoài của Cát Tường, đã nằm trong E15.</li><li><b>Hàng tồn kho (156) và tài sản thuế hoãn lại (243) cuối năm ${year}:</b> không có phần mang sang, vì hàng của năm ${p} đã bán hết. Số giảm trừ ở đây chỉ của E07, E08 năm ${year}.</li></ul>`;
}
const bridgeCard = () => `<div class="card"><h2>Mang số chốt 2026 sang 2027</h2>
  <p><b>Vấn đề:</b> bảng hợp nhất không có số dư đầu kỳ để kế thừa, vì mỗi năm lại bắt đầu từ cộng ngang BCTC riêng.</p>
  ${buocTinh([
    ['Lặp lại bút toán loại trừ đầu tư và phân loại lại', 'Ghi nguyên như năm 2026.'],
    ['Ghi lại các điều chỉnh lãi của năm trước', 'Năm trước ghi vào kết quả kinh doanh, năm nay ghi vào lợi nhuận chưa phân phối (421). Đó là các bút toán E04a, E06a, E06b, E15a, E16a.'],
    ['Đối chiếu', 'Hai cột của bảng dưới phải bằng nhau.', 'Đầu kỳ 2027 = số chốt 31/12/2026'],
  ])}
  ${table(['Chỉ tiêu', 'Chốt 31/12/2026', 'Đầu kỳ 2027', 'Cách mang sang'], bridgeRows())}${mangSangHtml()}${chiTietMangSang()}</div>`;
const LESSONS = [
  { t: 'Tập đoàn mẫu', r: () => `<div class="card"><h2>Tập đoàn mẫu</h2>
      <div class="flow"><strong>Bắt đầu từ đây.</strong><ol class="start-steps">${year === 2026 ? '<li>Học bài 1 đến bài 11 với năm 2026, năm đầu tiên sau ngày mua.</li><li>Ở bài 11, xem báo cáo cuối cùng rồi bấm chốt số 2026.</li><li>Học lại từ bài 2 với năm 2027: đầu kỳ chính là số vừa chốt, có thêm các bút toán mang sang.</li>' : '<li>Học từ bài 2 đến bài 11 với năm 2027: đầu kỳ là số chốt 31/12/2026, có thêm các bút toán mang sang.</li>'}<li>Xong hai năm, học phần nâng cao và chuyên đề. Các bài đó dùng tình huống riêng, không phụ thuộc năm.</li></ol></div>
      <p>Mọi quan hệ bên trong tập đoàn phải được loại bỏ (TT202 Điều 11 khoản 5). Ngày mua của các khoản đầu tư là 31/12/2025.</p>
      ${moBai1() ? groupTree() : plainTree()}</div>
      ${pl1Done() ? '' : plExercise()}${moBai1() ? overview() : ''}<div class="card"><h3>Lộ trình</h3>${buocTinh([
        ['Cộng ngang', 'Cộng BCTC riêng của công ty mẹ và các công ty con.'],
        ['Ghi bút toán hợp nhất', 'Loại bỏ các quan hệ nội bộ.'],
        ['Ra số hợp nhất', '', 'Số hợp nhất = cộng ngang + bút toán hợp nhất'],
        year === 2026 ? ['Đối chiếu và chốt số', 'Số chốt 2026 là đầu kỳ của năm 2027.'] : ['Đối chiếu', 'Đầu kỳ 2027 phải bằng số chốt 31/12/2026.'],
      ])}<h4>Nhãn WP</h4><ul><li>Mỗi bút toán có nhãn WP, là chỉ mục hồ sơ làm việc.</li><li>Bấm vào nhãn để xem WP năm ${year} ngay trên web, bấm ⬇ bên cạnh để tải file.</li><li>Danh sách đủ các WP: <a href="${wpUrl('00000')}" download>danh mục WP</a>. Bảng tổng: <a href="${wpUrl('RPT-001')}" download>RPT-001</a>.</li></ul><p>Đơn vị: triệu VND.</p></div>${excelBox()}` }, /* v55 (Ngo Ba Hung): link bo WP mau */
  { t: 'Cộng ngang', r: () => {
      const tb = D.tb[year];
      const rows = D.tai_khoan.filter(a => CONSOL.some(e => tb[e][a.ma])).map(a => [`${a.ma} – ${a.ten}`, ...CONSOL.map(e => tb[e][a.ma]), CONSOL.reduce((s, e) => s + tb[e][a.ma], 0)]);
      return `${year === 2027 ? bridgeCard() : ''}<div class="card"><h2>Cộng ngang năm ${year}</h2>
        <h4>Cách đọc bảng</h4><ul><li>Mỗi dòng là một tài khoản, mỗi cột là một đơn vị. Cột cuối là tổng các đơn vị.</li><li>Số dư Nợ ghi số dương, số dư Có nằm trong ngoặc.</li><li>Công ty liên kết không có cột, vì không cộng ngang.</li></ul>
        ${(() => { const c = CONSOL.map(e => -(tb[e]['511'] || 0)), x = c.map((v, i) => [short(CONSOL[i]), v]).filter(([, v]) => v); return `<p><b>Ví dụ dòng 511 – Doanh thu:</b></p><p class="tinh">${x.map(([, v]) => soVN(v)).join(' + ')} = <b>${soVN(c.reduce((t, v) => t + v, 0))}</b></p>`; })()}
        <h4>Vì sao đây chưa phải số hợp nhất</h4><p>Số cộng ngang còn chứa ba thứ phải loại ở các bài sau:</p><ul><li>Khoản đầu tư của công ty mẹ và vốn của công ty con.</li><li>Công nợ, cho vay nội bộ.</li><li>Doanh thu, chi phí và lãi giữa các đơn vị trong tập đoàn.</li></ul>
        <h4>Điều chỉnh thì ghi ở đâu</h4><p>Mỗi bút toán trong các bài sau đều có dòng <b>Ghi ở</b> và <b>Sửa số của</b>. Có bốn trường hợp:</p>${table(['Việc', 'Ghi ở đâu', 'Sổ của đơn vị', 'Căn cứ'], [
          ['Loại trừ đầu tư, giao dịch nội bộ, lãi chưa thực hiện; LTTM, NCI, vốn chủ của liên kết', 'Bảng hợp nhất, sau khi cộng ngang', 'Công ty mẹ và công ty con giữ nguyên sổ. Vì vậy năm sau phải ghi lại, phần năm trước qua 421', 'TT202 Điều 10 khoản 11; Điều 11, 12'],
          ['Công ty con khác chính sách, khác kỳ kế toán, khác đồng tiền', 'Báo cáo của công ty con dùng để hợp nhất, trước khi cộng ngang', 'Sổ riêng của công ty con giữ nguyên', 'TT202 Điều 10 khoản 4, 5, 15'],
          ['Đơn vị ghi sai, ghi thiếu', 'Sổ riêng của chính đơn vị đó, trước khi phát hành BCTC', 'Đơn vị sai tự sửa. Phát hiện ở kỳ sau mà trọng yếu thì điều chỉnh hồi tố', 'VAS 29 đoạn 22, 23'],
          ['Công ty con sáp nhập vào công ty mẹ', 'Sổ riêng của công ty mẹ', 'Công ty mẹ ghi nhận tài sản, nợ nhận về', 'TT99 Điều 23 khoản 1']])}
        <h4>Bảng cộng ngang</h4>${table(['Tài khoản', ...CONSOL.map(short), 'Cộng ngang'], rows)}</div>`; } },
  { t: 'Đầu tư và LTTM', r: () => {
      const rows = Object.keys(G).map(e => [short(e), benGiu(e), G[e].gia_goc, G[e].tai_san_thuan, pcVN(G[e].ty_le), G[e].lttm]);
      return `<div class="card"><h2>Loại trừ đầu tư và lợi thế thương mại</h2>
        <p><strong>LTTM = Giá gốc − Tỷ lệ sở hữu × Tài sản thuần tại ngày mua</strong></p>
        ${(() => { const g = G.B, me = g.ty_le * g.tai_san_thuan, T = pcVN(g.ty_le), N = pcVN(1 - g.ty_le), nci = g.tai_san_thuan - me; return `<h4>Ví dụ Cát Tường: tính từng bước</h4><p>Đại An nắm ${T} Cát Tường, giá gốc ${soVN(g.gia_goc)}. Tài sản thuần Cát Tường ngày mua là ${soVN(g.tai_san_thuan)}.</p>${laySo([`<b>Giá gốc ${soVN(g.gia_goc)}:</b> tài khoản 221 trên sổ riêng của Đại An (${wpTag('23700.T02')}).`, `<b>Tài sản thuần ${soVN(g.tai_san_thuan)}:</b> vốn góp cộng 421 của Cát Tường tại 31/12/2025, xem phần Số dư các công ty con tại ngày mua.`])}${buocTinh([
          ['Tính phần Đại An nhận được', `Đại An chỉ có ${T} tài sản thuần.`, `${T} × ${soVN(g.tai_san_thuan)} = <b>${soVN(me)}</b>`],
          ['Tính LTTM', 'Giá gốc cao hơn phần nhận được.', `${soVN(g.gia_goc)} − ${soVN(me)} = <b>${soVN(g.lttm)}</b>`],
          ['Tính phần của cổ đông không kiểm soát', `${N} còn lại thuộc cổ đông ngoài, ghi vào NCI.`, `${N} × ${soVN(g.tai_san_thuan)} = <b>${soVN(nci)}</b>`],
          ['Kiểm tra bút toán cân', 'Bên Nợ là vốn Cát Tường và LTTM. Bên Có là khoản đầu tư và NCI.', `${soVN(g.tai_san_thuan)} + ${soVN(g.lttm)} = ${soVN(g.gia_goc)} + ${soVN(nci)} = ${soVN(g.gia_goc + nci)}`],
          ['Phân bổ LTTM hằng năm', 'Chia đều 10 năm, mức tối đa TT202 Điều 10 khoản 9 điểm a cho phép.', `${soVN(g.lttm)} / 10 = <b>${soVN(g.lttm / 10)}</b> mỗi năm`],
        ])}<p>Nếu có bằng chứng tổn thất vượt mức phân bổ hằng năm thì ghi nhận ngay trong kỳ.</p>`; })()}<h4>Tất cả công ty con</h4>
        ${table(['Công ty', 'Bên nắm giữ', 'Giá gốc', 'Tài sản thuần', 'Tỷ lệ', 'LTTM'], [...rows, ['Cộng LTTM gốc', '', '', '', '', rows.reduce((t, r) => t + (r[5] || 0), 0)]])}
        ${laySo(['<b>Giá gốc:</b> tài khoản 221 trên sổ riêng của đơn vị ở cột Bên nắm giữ. Riêng Minh Tâm là tổng của hai đơn vị, xem phần dưới.', '<b>Tài sản thuần:</b> phần Số dư các công ty con tại ngày mua.', `<b>Hồ sơ:</b> ${wpTag('23700.T02')} có giá gốc và tỷ lệ, ${wpTag('23700.T03')} có LTTM và NCI.`])}
        ${/* v120 (Ngo Ba Hung 2026-12-14): Minh Tam tinh gia phi gian tiep theo phan cua me, TT202 Dieu 42, 45 */ (() => { const g = G.K, na = g.tai_san_thuan, [a, b] = D.so_huu.K.ben_giu.map(x => x.gia_tri); return `<h4>Riêng Minh Tâm: có hai đơn vị cùng nắm</h4><p>Đại An nắm 53%, Phú Gia nắm 5%. Đại An chỉ có 96% Phú Gia, nên 4% khoản Phú Gia đầu tư là phần của cổ đông ngoài Phú Gia (TT202 Điều 42 khoản 2, 3; Điều 45 khoản 1, 2, 3).</p><p>Mỗi đơn vị ghi khoản đầu tư của mình theo giá gốc trên sổ riêng:</p>${table(['Đơn vị nắm', 'Tỷ lệ', 'Giá gốc'], [...D.so_huu.K.ben_giu.map(x => [`${short(x.dv)} (TK ${x.tk})`, pcVN(x.ty_le), x.gia_tri]), ['Cộng', '58%', a + b]], true)}${laySo([`<b>${soVN(a)} và ${soVN(b)}:</b> bảng phân loại đầu tư ở ${wpTag('23700.T02')}, dòng Minh Tâm. Đây là giá gốc ghi sổ; bộ số mẫu không có hợp đồng mua và chứng từ thanh toán. Cộng lại ${soVN(a + b)}, bằng giá gốc Minh Tâm ở bảng trên.`, `<b>${soVN(b)} đang ở 228:</b> bút toán E00.KF chuyển sang 221 trước khi loại trừ.`, `<b>${soVN(na)}:</b> tài sản thuần Minh Tâm ngày mua, ở bảng trên.`, '<b>96%:</b> tỷ lệ Đại An nắm Phú Gia, ở bảng trên.'])}${buocTinh([
          ['Giá phí tính cho Đại An', 'Giá gốc của Đại An cộng 96% giá gốc của Phú Gia.', `${soVN(a)} + 96% × ${soVN(b)} = <b>${soVN(a + .96 * b)}</b>`],
          ['Tỷ lệ lợi ích của Đại An', 'Phần nắm trực tiếp cộng phần nắm qua Phú Gia.', '53% + 96% × 5% = <b>57,8%</b>'],
          ['LTTM', 'Giá phí trừ phần của Đại An trong tài sản thuần.', `${soVN(a + .96 * b)} − 57,8% × ${soVN(na)} = <b>${soVN(g.lttm)}</b>`],
          ['NCI ngày mua', 'Phần tài sản thuần của cổ đông ngoài, trừ 4% giá gốc của Phú Gia. 42,2% = 100% − 57,8%.', `42,2% × ${soVN(na)} − 4% × ${soVN(b)} = <b>${soVN(g.nci)}</b>`],
        ])}`; })()}</div>
        ${ngayMuaCard()}
        ${entriesCard(['E00', 'E01', 'E02', 'E03', 'E04a', 'E04'])}
        ${boxVD('Khi không còn hoạt động liên tục', /* v114 (Ngo Ba Hung 2026-12-14): tach 2 truong hop, can cu TT99 va TT202 */ '<p>LTTM theo dõi riêng từng công ty con, nên phải xem ai không còn hoạt động liên tục.</p>' + table(['', 'Công ty mẹ không hoạt động liên tục', 'Chỉ công ty con A không hoạt động liên tục'], [['Căn cứ', 'TT99 Điều 24 khoản 8', 'TT202 Điều 10 khoản 9 điểm a (đánh giá tổn thất LTTM)'], ['LTTM nào', 'Tất cả công ty con', 'Riêng A; công ty con khác phân bổ bình thường'], ['Ghi vào 642', 'Toàn bộ phần chưa phân bổ', 'Số tổn thất, nếu lớn hơn mức phân bổ năm; tổn thất hết thì ghi hết phần còn lại'], ['Thuyết minh', 'Xem bài Phạm vi và tỷ lệ', 'Lý do LTTM bị tổn thất (TT43/2026 Phụ lục I, mục 15)']]) + '<p>Phần này chỉ nói về LTTM. Mẹ và con lập báo cáo thế nào: xem phần Lý thuyết cơ bản của bài Phạm vi và tỷ lệ.</p>' + '<br>' + bt('Ghi hết LTTM còn lại', 'Công ty con A sắp giải thể, LTTM tổn thất hết. LTTM gốc 1.000, đã phân bổ 600.', [['Nợ 642 – Chi phí quản lý', 400, 0], ['Có 279 – LTTM', 0, 400]]) + buocTinh([['Lấy LTTM gốc trừ phần đã phân bổ', '', '1.000 − 600 = <b>400</b>'], ['Ghi một lần vào chi phí quản lý năm đó', 'Số 400 đã gồm mức phân bổ 100 của năm, không cộng thêm.', 'Nợ 642: 400, Có 279: 400']]) + '<ul><li>Sổ riêng của A không có LTTM này.</li></ul>' + /* v114 (Ngo Ba Hung 2026-12-14): ton that mot phan */ '<h4>Khi LTTM chỉ tổn thất một phần</h4><p>Ví dụ: LTTM gốc 1.000, phân bổ 10 năm, đầu năm 7 còn 400. Tổn thất năm 7 là 250.</p>' + buocTinh([['Lấy mức phân bổ năm', '', '1.000 / 10 = 100'], ['Chọn số lớn hơn', 'So tổn thất với mức phân bổ, không cộng hai số (TT202 Điều 20 khoản 1). So riêng từng công ty con, không so số tổng.', '250 lớn hơn 100, ghi 642 số <b>250</b>'], ['Tính LTTM còn lại', '', '400 − 250 = <b>150</b>']]) + '<p>Các mức tổn thất khác:</p>' + table(['Tổn thất năm 7', 'Mức phân bổ năm', 'Ghi vào 642', 'LTTM còn lại'], [[0, 100, 100, 300], [60, 100, 100, 300], [250, 100, 250, 150], [400, 100, 400, 0]]) + '<h4>Lưu ý</h4><ul><li><b>Xem lại thời gian phân bổ cuối mỗi năm</b> (VAS 11 đoạn 54). Tổng thời gian không quá 10 năm (TT202 Điều 20 khoản 1).</li></ul>')}
        ${ve421({ tk: '642', ten: 'Chi phí quản lý doanh nghiệp', nay: ['E04'], truoc: ['E04a'] })}
        ${quiz('a-gc', 'LTTM gốc 1.000, đã phân bổ 300, tập đoàn không còn hoạt động liên tục. Phải tính ngay vào chi phí bao nhiêu?', 700, `
Bước 1. Xác định quy định: khi không còn hoạt động liên tục, công ty mẹ dừng ghi nhận LTTM. Phần chưa phân bổ tính ngay vào chi phí quản lý doanh nghiệp.
Bước 2. Tính phần chưa phân bổ: 1.000 − 300 = 700.
Căn cứ: TT99 Điều 24 khoản 8.`)}
        ${(() => { /* v105 (Ngo Ba Hung 2026-12-09): hoi theo nam dang xem */ const goc = Object.values(G).reduce((s, g) => s + g.lttm, 0), k = year - 2025, nam = goc / 10, da = nam * k; return quiz('q-gw', `Tổng LTTM còn lại trên báo cáo tình hình tài chính 31/12/${year} là bao nhiêu?`, Math.round((goc - da) * 100) / 100, `
Bước 1. Cộng LTTM gốc của các công ty con ở bảng đầu bài: ${fmt(goc)}.
Bước 2. Số phân bổ mỗi năm, chia đều 10 năm: ${fmt(goc)} / 10 = ${fmt(nam)}.
Bước 3. Đã phân bổ đến 31/12/${year} là ${k} năm (${YEARS.filter(y => y <= year).join(' và ')}): ${fmt(nam)} × ${k} = ${fmt(da)}.
Bước 4. LTTM còn lại: ${fmt(goc)} − ${fmt(da)} = ${fmt(goc - da)} (làm tròn 2 chữ số thập phân).
Căn cứ: TT202 Điều 20 khoản 1.`); })()}`; } },
  { t: 'Hàng tồn kho nội bộ', r: () => `<div class="card"><h2>Bán hàng nội bộ và lãi chưa thực hiện</h2>
      <p><b>Tình huống:</b> Cát Tường bán hàng cho Đại An với biên lãi 20%.</p>
      <p><b>Có ba việc phải làm</b> (TT202 Điều 26):</p><ol class="ds-buoc"><li>Loại doanh thu và giá vốn nội bộ.</li><li>Loại lãi trong tồn kho, kèm thuế hoãn lại.</li><li>Năm sau hoàn nhập phần lãi đầu kỳ.</li></ol>
      <h4>Bán lãi và bán lỗ xử lý khác nhau ${TAG_RIENG}</h4><p>Bộ số mẫu chỉ có trường hợp bán lãi. Ví dụ bán lỗ: giá gốc bên bán 100, giá bán nội bộ 80, bên mua còn giữ hết hàng.</p>${GO('bên bán và bên mua, xem bảng Sửa số của ai bên dưới.')}${table(['Trường hợp', 'Năm nay', 'Thuế hoãn lại', 'Năm sau, khi hàng đã bán ra ngoài'], [['Bán có lãi', 'Loại doanh thu và giá vốn: Nợ 511 / Có 632. Loại lãi trong hàng còn tồn: Nợ 632 / Có 156', 'Nợ 243 / Có 821', 'Nợ 421 / Có 632; thuế Nợ 821 / Có 421'], ['Bán lỗ, giá trị thuần lớn hơn giá gốc 100', 'Loại lỗ, đưa hàng về 100: Nợ 511: 80, Nợ 156: 20 / Có 632: 100', 'Nợ 821 / Có 347: 20 × 20% = 4', 'Nợ 632 / Có 421: 20; thuế Nợ 421 / Có 821: 4'], ['Bán lỗ, giá trị thuần nhỏ hơn giá gốc 100', 'Giữ khoản lỗ, chỉ loại doanh thu và giá vốn: Nợ 511 / Có 632: 80', 'Không có', 'Không có']])}<p style="margin-top:10px"><b>Năm sau hàng vẫn chưa bán ra ngoài:</b> 156 của bên mua vẫn ghi theo giá nội bộ nên phải sửa lại. Lãi, lỗ thuộc năm trước nên ghi 421.</p><ul><li><b>Bán có lãi:</b> Nợ 421 / Có 156; thuế Nợ 243 / Có 421.</li><li><b>Bán lỗ, đã loại lỗ:</b> Nợ 156 / Có 421: 20; thuế Nợ 421 / Có 347: 4.</li></ul><p>Bộ số mẫu ra cùng kết quả bằng hai bước: hoàn nhập đầu kỳ (E06a, E06b), rồi loại lại lãi trong hàng tồn cuối kỳ (E07, E08).</p>
      <h4>Sửa số của ai</h4><p>Bên bán vẫn giữ doanh thu và lãi, lỗ trên sổ riêng. Bên mua vẫn ghi hàng theo giá mua nội bộ. Hai bên không ghi thêm gì; mọi điều chỉnh nằm trên bảng hợp nhất.</p>${table(['Tài khoản', 'Đang nằm trên sổ của', 'Vì sao phải sửa'], [['511', 'Bên bán', 'Doanh thu bán cho đơn vị trong tập đoàn'], ['632', 'Bên bán; và bên mua khi đã bán hàng ra ngoài', 'Giá vốn của lần bán nội bộ, và phần lãi, lỗ nội bộ nằm trong giá vốn của bên mua'], ['156', 'Bên mua, đang giữ hàng', 'Hàng ghi theo giá nội bộ, phải đưa về giá gốc của bên bán'], ['243, 347, 821 hoãn lại', 'Không đơn vị nào', 'Chỉ phát sinh trên hợp nhất do giá trị hàng khác cơ sở tính thuế']])}
      <h4>Lãi, lỗ bị loại tính vào phần của ai</h4><p>Tính theo <b>bên bán</b>, vì bên bán là bên đã ghi lãi, lỗ. Các bút toán này cũng ghi trên bảng hợp nhất.</p>${table(['Bên bán', 'Lãi, lỗ bị loại thuộc về', 'Ghi thêm cho NCI'], [['Công ty mẹ', 'Công ty mẹ chịu hết', 'Không ghi'], ['Công ty con, bán lãi', 'Công ty mẹ và NCI theo tỷ lệ', 'Nợ 429 / Có LNST của cổ đông không kiểm soát'], ['Công ty con, bán lỗ và đã loại lỗ', 'Công ty mẹ và NCI theo tỷ lệ', 'Nợ LNST của cổ đông không kiểm soát / Có 429']])}<p>Trong bộ số mẫu, bên bán là Cát Tường. Bút toán E15 ở bài Cổ đông không kiểm soát đã tính luôn phần này, nên không ghi riêng.</p><p>Căn cứ: TT202 Điều 26 khoản 1, khoản 2 điểm a đến đ.</p></div>
      ${icSoLieu()}${entriesCard(['E05', 'E06a', 'E06b', 'E07', 'E08'])}
      ${ve421({ tk: '632', ten: 'Giá vốn hàng bán', nay: ['E07'], truoc: ['E06a'], them: 'Thuế hoãn lại của phần này cũng chuyển như vậy: E06b ghi Có 421, Nợ 821 cho phần thuế năm trước đã ghi.' })}
      ${quiz('q-urp', `Cuối năm ${year} Đại An còn ${fmt(D.ic[year].held_close)} hàng mua từ Cát Tường, biên lãi 20%. Lãi chưa thực hiện trước thuế là bao nhiêu?`, D.ic[year].held_close * 0.2, `
Bước 1. Lấy giá trị hàng mua nội bộ còn trong kho Đại An: ${fmt(D.ic[year].held_close)}.
Bước 2. Nhân biên lãi. Biên lãi tính trên giá Cát Tường bán, tức đúng giá Đại An đang ghi hàng: ${fmt(D.ic[year].held_close)} × 20% = ${fmt(D.ic[year].held_close * 0.2)}. Đây là đáp án, số trước thuế.
Bước 3. Nếu hỏi số sau thuế thì trừ thêm thuế: ${fmt(D.ic[year].held_close * 0.2)} × 20% = ${fmt(D.ic[year].held_close * 0.04)}, còn ${fmt(D.ic[year].held_close * 0.16)}.
Căn cứ: TT202 Điều 26 khoản 1.`)}` },
  { t: 'Công nợ và vay nội bộ', r: () => {
      const c = D.cong_no_noi_bo[year];
      return `<div class="card"><h2>Công nợ và khoản vay nội bộ</h2><p>Làm theo thứ tự (TT202 Điều 32 khoản 1, 2):</p>${buocTinh([
          ['Đối chiếu hai bên theo từng cặp tài khoản', 'Phải thu ở 131 so với phải trả ở 331, phải thu ở 138 so với phải trả ở 338.', c.chi_tiet.map(x => `${x.tk}: ${soVN(x.phai_thu)} − ${soVN(x.phai_tra)} = <b>${soVN(x.phai_thu - x.phai_tra)}</b>`)],
          ['Tìm nguyên nhân nếu lệch', 'Không được bù trừ cho khớp khi chưa rõ nguyên nhân.', c.chenh_lech ? `Năm ${year} lệch ${soVN(c.chenh_lech)}: tiền đang chuyển, xem thẻ ngay bên dưới` : `Năm ${year} không lệch, bỏ qua bước này`],
          ['Loại trừ phần đã khớp (E09)', '', `Tổng loại trừ: ${c.chi_tiet.map(x => soVN(Math.min(x.phai_thu, x.phai_tra))).join(' + ')} = <b>${soVN(c.chi_tiet.reduce((t, x) => t + Math.min(x.phai_thu, x.phai_tra), 0))}</b>`],
        ])}
        ${table(['Đối chiếu ' + year, 'Số tiền'], [...c.chi_tiet.map(x => [`${x.tk} – ${x.noi_dung}: Cát Tường phải thu Đại An`, x.phai_thu]), ...c.chi_tiet.map(x => [`${x.tk} – ${x.noi_dung}: Đại An phải trả Cát Tường`, x.phai_tra]), ['Chênh lệch', c.chenh_lech]], true)}
        ${laySo([`<b>Phải thu:</b> 131, 138 trên sổ Cát Tường. <b>Phải trả:</b> 331, 338 trên sổ Đại An. Hai bên đặt cạnh nhau ở ${wpTag('23300.T01')}.`, `<b>Khoản vay ${soVN(D.vay_nb)} (E10):</b> Đại An ghi cho vay, Cát Tường ghi đi vay, hai bên bằng nhau (${wpTag('24400.T01')}).`, `<b>Lãi vay ${soVN(D.lai_vay_nb)} (E11):</b> Đại An ghi 515, Cát Tường ghi 635 (${wpTag('24400.T01')}). Bộ số mẫu không có hợp đồng vay; chia ngược ra ${soVN(D.lai_vay_nb)} / ${soVN(D.vay_nb)} = ${pcVN(D.lai_vay_nb / D.vay_nb)} một năm.`])}
        <h4>Hai cặp tài khoản công nợ nội bộ</h4><ul><li><strong>131/331:</strong> tiền mua bán hàng. Cát Tường bán hàng cho Đại An.</li><li><strong>138/338:</strong> khoản chi hộ. Cát Tường trả hộ nhà cung cấp của Đại An.</li></ul><p>Mỗi cặp đối chiếu và loại trừ riêng, không lấy phải thu ở 131 trừ phải trả ở 338.</p>
        <h4>Nếu công nợ nội bộ bằng ngoại tệ</h4><ul><li><b>Số dư:</b> vẫn loại hết (TT202 Điều 32 khoản 1).</li><li><b>Doanh thu, chi phí tài chính do đánh giá lại:</b> hai bên cùng ghi sổ bằng VND thì bên này lãi, bên kia lỗ, loại hết trên bảng hợp nhất: Nợ 515 của bên lãi / Có 635 của bên lỗ (TT202 Điều 32 khoản 3).</li><li><b>Ngoại lệ:</b> giao dịch với cơ sở ở nước ngoài ghi sổ bằng ngoại tệ thì chỉ một bên có chênh lệch, không có khoản đối ứng nên giữ lại (VAS 10 đoạn 28, TT43/2026 dẫn tới). Ví dụ có số ở bài Chuyển đổi ngoại tệ.</li></ul>
        <h4>Vì sao không dùng 136/336</h4><ul><li>Hai tài khoản này dành cho đơn vị cấp trên và đơn vị hạch toán phụ thuộc trong cùng một pháp nhân. Cát Tường là công ty con có pháp nhân riêng.</li><li>TT99 Phụ lục II, Tài khoản 336 mục 1b ghi rõ không phản ánh giao dịch giữa công ty mẹ với công ty con và giữa các công ty con với nhau. Xem thêm Tài khoản 136 mục 1a.</li></ul></div>
        ${c.chenh_lech ? box('Khoản tiền đang chuyển ' + fmt(c.chenh_lech) + ' (nguyên nhân chênh lệch)', table(['Ngày', 'Việc xảy ra', 'Đại An ghi', 'Cát Tường ghi'], [
          ['31/12/' + year, 'Đại An lập ủy nhiệm chi trả Cát Tường ' + fmt(c.chenh_lech) + ' tiền hàng; ngân hàng trừ tiền tài khoản Đại An ngay trong ngày', 'Nợ 331 / Có 112: ' + fmt(c.chenh_lech), 'Chưa ghi (chưa nhận được tiền)'],
          ['31/12/' + year + ' (khóa sổ)', 'Tiền đang trên đường giữa hai ngân hàng', 'Phải trả còn ' + fmt(c.chi_tiet[0].phai_tra), 'Phải thu vẫn ' + fmt(c.chi_tiet[0].phai_thu)],
          ['02/01/' + (year + 1), 'Tiền về tài khoản Cát Tường (giấy báo Có)', '–', 'Nợ 112 / Có 131: ' + fmt(c.chenh_lech) + ' (ghi vào năm sau)']]) + '<h4>Xử lý trên hợp nhất</h4>' + buocTinh([['Lấy chứng từ chứng minh', 'Ủy nhiệm chi và sổ phụ ngân hàng của Đại An ngày 31/12, giấy báo Có của Cát Tường ngày 02/01.'], ['Xác định tiền thuộc về ai', 'Tiền đã rời Đại An mà chưa tới Cát Tường. Với tập đoàn, đó vẫn là tài sản của mình.'], ['Ghi tiền đang chuyển (E09a)', 'Báo cáo tình hình tài chính trình bày 113 trong chỉ tiêu Tiền (mã 111).', 'Nợ 113 – Tiền đang chuyển, Có 131 – Phải thu khách hàng: <b>' + fmt(c.chenh_lech) + '</b>'], ['Kiểm tra lại rồi mới bù trừ 131/331', '', fmt(c.chi_tiet[0].phai_thu) + ' − ' + fmt(c.chenh_lech) + ' = ' + fmt(c.chi_tiet[0].phai_tra) + ', khớp với phải trả của Đại An']])) : ''}  ${''/* v97: neu ro tien dang chuyen */}
        ${year === 2027 ? quiz('q-diff', 'Đối chiếu năm 2027: chênh lệch công nợ nội bộ giữa Cát Tường và Đại An là bao nhiêu?', 150, '\nBước 1. Cộng phải thu trên sổ Cát Tường: 1.500 (131) + 300 (138) = 1.800.\nBước 2. Cộng phải trả trên sổ Đại An: 1.350 (331) + 300 (338) = 1.650.\nBước 3. Chênh lệch: 1.800 − 1.650 = 150, nằm ở cặp 131/331.\nBước 4. Tìm nguyên nhân: ngày 31/12/2027 Đại An chuyển khoản trả 150 tiền hàng và ghi giảm phải trả. Tiền đến tài khoản Cát Tường ngày 02/01/2028, nên cuối năm Cát Tường chưa ghi giảm phải thu.\nBước 5. Ghi vào Tiền đang chuyển: Nợ 113, Có 131 số 150 (E09a).\nCăn cứ: TT202 Điều 32 khoản 1, 2.') : ''}
        ${boxVD('Ngắn hạn, dài hạn và bù trừ', '<h4>Tách ngắn hạn và dài hạn</h4><p>Khoản dài hạn nay còn 12 tháng trở xuống phải chuyển sang ngắn hạn trên báo cáo của từng bên (TT99 Điều 20 khoản 4 điểm d). Ví dụ vay nội bộ 1.000, trong đó 200 đến hạn năm sau.</p>' + buocTinh([['Ngắn hạn', 'Phần đến hạn trong 12 tháng tới.', '200'], ['Dài hạn', 'Phần còn lại.', '1.000 − 200 = 800'], ['Loại trừ theo từng chỉ tiêu', 'Số bên cho vay trừ số bên vay.', ['Ngắn hạn: 200 − 200 = 0', 'Dài hạn: 800 − 800 = 0']]]) + table(['Vay nội bộ 1.000, 200 đến hạn năm sau', 'Bên vay', 'Bên cho vay', 'Hợp nhất'], [['Ngắn hạn', 200, 200, 0], ['Dài hạn', 800, 800, 0]]) + bt('Loại khoản vay theo đúng kỳ hạn', 'Ngắn hạn loại với ngắn hạn, dài hạn loại với dài hạn (TT202 Điều 31 khoản 5 điểm a).', [['Nợ 341 – Vay ngắn hạn', 200, 0], ['Nợ 341 – Vay dài hạn', 800, 0], ['Có 1283 – Cho vay ngắn hạn', 0, 200], ['Có 1283 – Cho vay dài hạn', 0, 800]]) + '<p style="margin-top:10px"><b>Nếu một bên phân loại khác:</b> bên đó vẫn để cả 1.000 ở dài hạn thì ngắn hạn lệch 200, dài hạn cũng lệch 200, loại trừ không về 0. Vì vậy hai bên phải phân loại cùng cách. Bên nào phân loại sai thì bên đó sửa trên báo cáo riêng của mình, không sửa trên bảng hợp nhất.</p><h4>Lãi vay nội bộ: xem bên vay ghi vào đâu</h4><p>Bút toán E11 chỉ đúng cho dòng đầu của bảng.</p>' + GO('515 của bên cho vay. 635 của bên vay ở dòng đầu, của bên cho vay ở dòng cuối. 241 của bên vay.') + table(['Trường hợp', 'Bút toán loại', 'Lưu ý'], [['Bên vay dùng tiền cho kinh doanh thông thường, lãi vào chi phí tài chính', 'Nợ 515 / Có 635', 'Lợi nhuận không đổi'], ['Bên vay vốn hóa lãi vào công trình; bên cho vay dùng vốn tự có', 'Nợ 515 (lãi năm nay), Nợ 421 (lãi đã vốn hóa các năm trước) / Có 241 (lũy kế)', 'Có thuế hoãn lại: Nợ 243 / Có 821 phần năm nay, Có 421 phần năm trước'], ['Bên vay vốn hóa lãi vào công trình; bên cho vay đi vay lại của bên ngoài tập đoàn', 'Nợ 515 / Có 635', 'Giữ lãi trong giá trị công trình, vì tập đoàn thật sự trả lãi ra ngoài']]) + '<p>Căn cứ: TT202 Điều 31 khoản 3, khoản 5 điểm b, c1, c2.</p><h4>Lãi vay nội bộ đã tính nhưng chưa trả</h4><p>Số dư này cũng phải loại, ngoài bút toán loại doanh thu và chi phí lãi: Nợ 335 của bên vay / Có 138 của bên cho vay. Bên vay ghi ở 338 thì Nợ 338 (TT202 Điều 31 khoản 4). Ví dụ có số ở bài Ngân hàng thành viên.</p>' + buTruBenNgoai())}
        ${quiz('a-rc', 'Vay nội bộ 1.500, trong đó 300 đến hạn trong 12 tháng tới. Sổ bên vay còn dài hạn bao nhiêu?', 1200, `
Bước 1. Tách phần đến hạn trong 12 tháng tới sang nợ ngắn hạn: 300.
Bước 2. Phần còn ở dài hạn: 1.500 − 300 = 1.200.
Bên cho vay cũng phải tách cùng cách. Trên hợp nhất, cả 1.200 dài hạn lẫn 300 ngắn hạn đều bị loại với khoản cho vay tương ứng.
Căn cứ: TT202 Điều 31 khoản 1, 2.`)}
        ${entriesCard(['E09a', 'E09', 'E10', 'E11'])}
        ${bankCard()}`; } },
  { t: 'Ma trận công nợ', r: () => {
      const ICE = ['M', 'A', 'B', 'C'];
      const head = ['Phải thu ↓ / Phải trả →', ...ICE.map(short)];
      const rows = ICE.map(r => `<tr><th class="l">${short(r)}</th>${ICE.map(c => {
        if (r === c) return '<td>·</td>';
        const p = IC.find(x => x.thu === r && x.tra === c && (!icTk || x.tk === icTk));
        if (!p) return '<td>–</td>';
        const d = p.pt - p.ptr;
        return `<td><button type="button" class="${d ? 'diff' : 'same'}" data-ic="${p.id}" aria-pressed="${p.id === icPick}" aria-label="${short(r)} phải thu ${short(c)}, chênh lệch ${d}">${d ? fmt(d) : 'Khớp'}</button></td>`;
      }).join('')}</tr>`).join('');
      const tongPT = icSum(p => p.pt), tongPTr = icSum(p => p.ptr), sauPT = icSum(p => p.ptS), sauPTr = icSum(p => p.ptrS);
      return `<div class="card"><h2>Ma trận công nợ theo từng cặp</h2>
        <div class="flow">Bút toán loại trừ công nợ nội bộ của bộ số (E09, E09a) đã ghi ở bài Công nợ và vay nội bộ. Bài này dùng số ví dụ riêng trên bốn đơn vị để luyện đối chiếu.</div>
        <h4>Cách đọc ma trận</h4><ul><li><strong>Dòng</strong> là bên phải thu, <strong>cột</strong> là bên phải trả.</li><li>Mỗi ô = phải thu − phải trả.</li><li>Số dương: phải thu lớn hơn. Số trong ngoặc: phải trả lớn hơn. Khớp: bằng nhau.</li></ul>
        <h4>Cách làm với từng ô lệch</h4><ol class="ds-buoc"><li><b>Bắt buộc:</b> tìm ra nguyên nhân và chứng từ của mọi ô lệch, kể cả ô dưới ngưỡng.</li><li>Ghi bút toán theo đúng nguyên nhân, hoặc để lại và giải thích nếu dưới ngưỡng. Ngưỡng giả định: từng khoản ${IC_MUC}, tổng các khoản để lại ${IC_TONG}. Xem khung Giả định ngưỡng bên dưới.</li><li>Loại trừ phần đã khớp.</li></ol>
        <h4>Lập ma trận riêng cho từng cặp tài khoản</h4><ul><li><strong>131/331:</strong> mua bán hàng, dịch vụ.</li><li><strong>138/338:</strong> chi hộ, phí, khoản khác.</li></ul><p>Phải thu ở tài khoản này chỉ được loại với phải trả ở tài khoản tương ứng. Không dùng 136/336, lý do ở bài Công nợ và vay nội bộ.</p><div class="years" role="group" aria-label="Cặp tài khoản">${['', '131', '138'].map(k => `<button type="button" data-ictk="${k}" aria-pressed="${k === icTk}">${k ? k + '/' + (+k + 200) : 'Tất cả'}</button>`).join('')}</div>${UNIT('triệu VND')}<div class="scroll"><table class="matrix"><thead><tr>${head.map((h, i) => `<th class="${i ? '' : 'l'}">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
        <p style="margin-top:10px">Bấm vào một ô để xem nguyên nhân và bút toán.</p></div>
        <div class="card" id="ic-detail">${icDetail()}</div>
        <div class="card"><h3>Đừng chỉ nhìn tổng</h3>${buocTinh([
          ['Nhìn tổng', '', `${fmt(tongPT)} − ${fmt(tongPTr)} = <b>${fmt(tongPT - tongPTr)}</b>`],
          ['Nhìn từng cặp', 'Có hai ô lệch trái dấu, do Cát Tường ghi nhầm đối tượng phải trả.', ['Đông Hải phải thu Cát Tường: 50', 'Bảo Tín phải thu Cát Tường: (50)']],
          ['Kết luận', 'Hai ô triệt tiêu nhau nên tổng không cho thấy lỗi. Vì vậy phải đối chiếu theo từng cặp.', '50 − 50 = 0'],
        ])}</div>
        ${icNguong()}
        <div class="card classify"><h3>Luyện tập: mỗi cặp xử lý thế nào?</h3>
          <p>Chọn cách xử lý cho từng cặp. Hai phương án luôn sai: bù trừ cho khớp, và đưa chênh lệch vào chi phí khi chưa rõ bản chất.</p>
          ${table(['Cặp', 'Chênh lệch', 'Tình huống', 'Cách xử lý', ''], IC.filter(p => p.pt !== p.ptr).map(p => [
            `${short(p.thu)} – ${short(p.tra)}`, p.pt - p.ptr, `<span style="font-family:var(--sans);white-space:normal;display:block;min-width:150px;text-align:left">${p.vd.split('.')[0]}.</span>`,
            `<select data-ica="${p.id}" aria-label="Cách xử lý cặp ${short(p.thu)} và ${short(p.tra)}">${['', ...IC_PA].map(o => `<option value="${o}" ${(icAns[kN(p.id)] || '') === o ? 'selected' : ''}>${o || 'Chọn'}</option>`).join('')}</select>`,
            `<span id="ica-${p.id}" style="font-family:var(--sans);white-space:normal;display:block;min-width:150px;text-align:left">${icPhanHoi(p)}</span>`]))}</div>
        <div class="card"><h3>Sau xử lý</h3>
          ${table(['Tổng các cặp', 'Phải thu', 'Phải trả', 'Chênh lệch'], [['Trước xử lý', tongPT, tongPTr, tongPT - tongPTr], ['Sau xử lý', sauPT, sauPTr, sauPT - sauPTr]])}
          <p style="margin-top:10px">Loại trừ phần bằng nhau theo từng cặp tài khoản:</p>${GO('331, 338 của bên phải trả; 131, 138 của bên phải thu.')}${table(['Tài khoản', 'Nợ', 'Có'], Object.keys(IC_TK).flatMap(k => { const v = IC.filter(p => p.tk === k).reduce((t, p) => t + Math.min(p.ptS, p.ptrS), 0); return v ? [['Nợ ' + IC_TK[k][1], v, 0], ['Có ' + IC_TK[k][0], 0, v]] : []; }))}<p style="margin-top:10px">Tổng loại trừ ${fmt(sauPTr)}. Phần còn lại ${fmt(sauPT - sauPTr)} là cặp Cát Tường và Bảo Tín, lệch do phí ngân hàng, được ghi vào danh sách chênh lệch còn lại.</p></div>
        ${quiz('q-ma', 'Sau khi xử lý tất cả các cặp, tổng chênh lệch còn lại là bao nhiêu?', sauPT - sauPTr, '\nBước 1. Lấy tổng sau xử lý ở bảng Tổng các cặp: phải thu ' + fmt(sauPT) + ', phải trả ' + fmt(sauPTr) + '.\nBước 2. Trừ đi: ' + fmt(sauPT) + ' − ' + fmt(sauPTr) + ' = ' + fmt(sauPT - sauPTr) + '.\nBước 3. Đối chiếu với từng cặp: chỉ còn cặp Cát Tường và Bảo Tín lệch do phí ngân hàng, được để lại. Các cặp khác đã xử lý hết.')}`; } },
  { t: 'Cổ tức nội bộ', r: () => `<div class="card"><h2>Cổ tức nội bộ</h2><p>Mỗi lần công ty con chia cổ tức, tách làm hai phần (TT202 Điều 30 khoản 1, khoản 3 điểm a):</p><ul><li><b>Phần trả cho tập đoàn:</b> chỉ là chuyển tiền trong nhà, nên loại khỏi doanh thu tài chính.</li><li><b>Phần trả cho cổ đông không kiểm soát:</b> tiền ra ngoài tập đoàn, làm giảm NCI.</li></ul><p>Bút toán chỉ ghi trong năm chia cổ tức. Năm 2026 chỉ có Bảo Tín; năm 2027 có các công ty con đã có lãi năm trước.</p><h4>Đã trả tiền hay chưa trả tiền</h4>${GO('515, 138 của bên nhận cổ tức; 421, 332 của công ty con chia cổ tức.')}${table(['Trường hợp', 'Phải làm'], [['Công ty con đã trả tiền', 'Chỉ loại doanh thu tài chính, như các bút toán dưới đây'], ['Đã có quyền nhận nhưng chưa trả tiền', 'Loại doanh thu tài chính như trên, và loại thêm công nợ phần của tập đoàn: Nợ 332 – Phải trả cổ tức, lợi nhuận / Có 138 – Phải thu khác. Phần còn phải trả cho cổ đông ngoài thì giữ lại']])}<p>TT202 Điều 30 khoản 1. Cả điều này chỉ nói về cổ tức chia từ lợi nhuận <b>sau ngày mua</b>. Bộ số mẫu giả định mọi cổ tức đều đã trả tiền.</p></div>${coTucSoLieu()}${entriesCard(['E12', 'E13', 'E14'])}
      ${boxVD('Cổ tức bằng cổ phiếu', '<p>Cách làm tùy loại công ty mẹ (TT202 Điều 30 khoản 2):</p>' + table(['Công ty mẹ', 'Trên sổ riêng', 'Khi hợp nhất'], [['Không thuộc sở hữu Nhà nước', 'Không ghi doanh thu tài chính (điểm b)', 'Trên bảng hợp nhất, chuyển phần của mẹ: Nợ 4111 của con / Có 4118 (điểm c). Có số ở bài Bảng tách chênh lệch đầu tư'], ['100% vốn Nhà nước', 'Nếu đã ghi tăng doanh thu và khoản đầu tư', 'Đảo lại bút toán đó']]) + '<br>' + bt('Công ty mẹ 100% vốn Nhà nước', 'Mẹ đã ghi cổ tức cổ phiếu 200 vào doanh thu và tăng khoản đầu tư. Các năm sau ghi Nợ 421 thay cho Nợ 515.', [['Nợ 515 – Doanh thu tài chính', 200, 0], ['Có 221 – Đầu tư vào công ty con', 0, 200]]) + '<h4>Số 200 ở đâu ra</h4>' + buocTinh([['Tính giá trị cổ phiếu mẹ nhận', 'Giả sử mẹ nhận thêm 20.000 cổ phiếu, mệnh giá 10.000 đồng.', '20.000 × 10.000 = 200.000.000 đồng = <b>200</b> triệu'], ['Đảo đúng số mẹ đã ghi', 'Doanh thu tài chính và khoản đầu tư trên hợp nhất trở về như chưa nhận cổ tức.', 'Nợ 515: 200, Có 221: 200']]))}` },
  { t: 'Cổ đông không kiểm soát', r: () => {
      const n = D.bien_dong_von[year].NCI;
      return `<div class="card"><h2>Lợi ích cổ đông không kiểm soát (NCI)</h2><p>Đại An giữ 70% Cát Tường, 30% còn lại là của cổ đông ngoài. Khi hợp nhất, số liệu Cát Tường vẫn cộng đủ 100%, rồi tách phần của cổ đông ngoài ra một dòng riêng. Dòng đó là NCI.</p>
        <h4>Cách tính NCI cuối kỳ</h4>${buocTinh([
          ['Lấy lãi của từng công ty con', 'Bắt đầu từ LNST trên BCTC riêng.'],
          ['Điều chỉnh lãi', 'Loại lãi chưa thực hiện nếu công ty con là bên bán; cộng phần lãi ở đơn vị mà nó nắm cổ phần.'],
          ['Nhân tỷ lệ của cổ đông ngoài', '', 'Phần NCI trong lãi = lãi đã điều chỉnh × tỷ lệ NCI'],
          ['Cộng dồn vào số đầu kỳ', 'Cổ tức trả cho cổ đông ngoài làm NCI giảm.', [`NCI cuối kỳ = đầu kỳ + phần lãi − cổ tức`, `Năm ${year}: ${soVN(n[0])} ${n[1] < 0 ? '−' : '+'} ${soVN(Math.abs(n[1]))} − ${soVN(Math.abs(n[2]))} = <b>${soVN(n[3])}</b>`]],
        ])}
        ${table(['Biến động NCI ' + year, 'Số tiền'], [['Đầu kỳ', n[0]], ['Phần lãi trong năm', n[1]], ['Cổ tức', n[2]], ['Cuối kỳ', n[3]]], true)}
        ${laySo([year === YEARS[0] ? `<b>Đầu kỳ ${soVN(n[0])}:</b> NCI tại ngày mua 31/12/2025, là tổng các dòng Có 429 của bút toán E02, E03 và các bút toán E03 của từng công ty con ở bài Đầu tư và LTTM.` : `<b>Đầu kỳ ${soVN(n[0])}:</b> số cuối kỳ năm ${year - 1}.`, `<b>Phần lãi ${soVN(n[1])}:</b> dòng Cộng, cột cuối của bảng Số liệu từng công ty con ở dưới (${wpTag('23700.T09')}).`, n[2] ? `<b>Cổ tức ${soVN(Math.abs(n[2]))}:</b> cột Phần NCI ở bài Cổ tức nội bộ.` : `<b>Cổ tức 0:</b> năm ${year} chỉ Bảo Tín chia cổ tức, mà Đại An nắm 100% Bảo Tín.`])}
        <h4>Bán xuôi và bán ngược</h4><p>Khi hàng mua nội bộ còn tồn, cần hỏi: <b>lãi nằm trên sổ của ai?</b> Lãi luôn nằm ở bên bán.</p>
        ${table(['', 'Bán xuôi', 'Bán ngược'], [['Ai bán cho ai', 'Công ty mẹ bán cho công ty con', 'Công ty con bán cho công ty mẹ'], ['Lãi nằm trên sổ của', 'Công ty mẹ', 'Công ty con'], ['Cổ đông ngoài có phần trong lãi đó không', 'Không, họ không có vốn ở công ty mẹ', 'Có, theo tỷ lệ họ nắm ở công ty con'], ['Khi loại lãi chưa thực hiện', 'Công ty mẹ chịu 100%, NCI không đổi', 'Công ty mẹ và NCI cùng chịu theo tỷ lệ']])}
        <p style="margin-top:10px"><b>Công ty con bán cho công ty con khác:</b> lãi vẫn nằm ở bên bán, nên NCI của công ty con bán chịu theo tỷ lệ, còn NCI của công ty con mua không đổi (TT202 Điều 26 khoản 1).</p>
        <p style="margin-top:10px">Trong bộ số này, Cát Tường bán cho Đại An là bán ngược, nên NCI chịu 30% (TT202 Điều 21, 22, 26). Cách tính chi tiết nằm ở phần "Số liệu từng công ty con".</p></div>
        ${boxVD('Khi lỗ vượt phần của NCI: VAS 25 và TT202 khác nhau', `<p><b>Tình huống:</b> công ty con lỗ 1.000 trong năm. Cổ đông ngoài giữ 30%, phần của họ trong tài sản thuần đầu năm là 200.</p>${buocTinh([
          ['Chia lỗ theo tỷ lệ', '', '1.000 × 30% = 300'],
          ['So với số NCI đang có', 'Số lỗ phải chịu lớn hơn số đang có, nên phát sinh phần vượt.', '300 − 200 = 100'],
          ['Quyết định ai chịu phần vượt 100', 'Hai văn bản khác nhau ở đúng bước này.'],
        ])}<h4>Cách của TT202 Điều 21 (bài dùng cách này)</h4><p>Lỗ luôn chia theo tỷ lệ, kể cả khi NCI thành số âm.</p>${buocTinh([
          ['NCI chịu đủ 30%', '', '1.000 × 30% = 300'],
          ['Công ty mẹ chịu 70%', '', '1.000 × 70% = 700'],
          ['NCI cuối kỳ', 'Số âm vẫn trình bày trong vốn chủ sở hữu.', '200 − 300 = <b>−100</b>'],
          ['Ghi trên bảng hợp nhất', 'Có LNST của cổ đông không kiểm soát là làm giảm lợi nhuận chia cho họ.', 'Nợ 429: 300, Có LNST của cổ đông không kiểm soát: 300'],
        ])}<h4>Cách của VAS 25 đoạn 24</h4><p>NCI chỉ chịu đến hết số đang có. Phần vượt công ty mẹ gánh, trừ khi cổ đông ngoài có nghĩa vụ ràng buộc và có khả năng bù lỗ.</p>${buocTinh([
          ['NCI chịu tối đa 200', 'Lấy số nhỏ hơn giữa 300 và 200.', 'NCI chịu 200'],
          ['Công ty mẹ chịu phần của mình và phần vượt', '', '700 + 100 = 800'],
          ['NCI cuối kỳ', 'Khi công ty con lãi trở lại, công ty mẹ nhận hết lãi đến khi bù đủ 100 đã gánh thay, sau đó mới chia lại cho NCI.', '200 − 200 = <b>0</b>'],
        ])}<h4>So sánh</h4>${table(['Chỉ tiêu', 'VAS 25 đoạn 24', 'TT202 Điều 21'], [['NCI chịu', 200, 300], ['Công ty mẹ chịu', 800, 700], ['Tổng lỗ chia ra', 1000, 1000], ['NCI cuối kỳ', 0, -100]])}<p style="margin-top:10px">Vị trí trình bày cũng khác: VAS 25 đoạn 23 để NCI riêng, ngoài nợ phải trả và vốn chủ của công ty mẹ; TT202 đưa NCI vào vốn chủ sở hữu. Bài theo TT202 vì đây là hướng dẫn lập báo cáo hợp nhất chi tiết và ban hành sau.</p>`)}
        ${ve421({ tk: 'NCI', ten: 'Lợi nhuận sau thuế của cổ đông không kiểm soát', nay: ['E15'], truoc: ['E15a'] })}
      ${quiz('a-nciloss', 'Con lỗ 500, NCI 40%, phần NCI trong tài sản thuần đang là 100. Theo TT202, NCI chịu bao nhiêu lỗ?', 200, `
Bước 1. Chia lỗ theo tỷ lệ: 500 × 40% = 200.
Bước 2. So với số đang có: 200 lớn hơn 100, nhưng TT202 Điều 21 khoản 2 vẫn chia đủ theo tỷ lệ. NCI chịu 200.
Bước 3. NCI còn lại: 100 − 200 = −100, trình bày số âm.
Nếu theo VAS 25 đoạn 24 thì NCI chỉ chịu 100, công ty mẹ chịu phần còn lại.`)}
        ${box('NCI khi có đầu tư chéo', `<p>Minh Tâm có ba nhóm cổ đông: Đại An 53%, Phú Gia 5%, cổ đông ngoài 42%. Phú Gia cũng là công ty con, do Đại An giữ 96% và cổ đông ngoài giữ 4%. Cần chia 5% của Phú Gia cho hai bên này.</p>${buocTinh([
          ['Chia 5% mà Phú Gia nắm', '', ['Về Đại An: 96% × 5% = 4,8%', 'Về cổ đông ngoài của Phú Gia: 4% × 5% = 0,2%']],
          ['Cộng phần của Đại An', 'Trực tiếp cộng với phần qua Phú Gia.', '53% + 4,8% = <b>57,8%</b>'],
          ['Cộng phần của cổ đông ngoài', 'Nắm thẳng Minh Tâm cộng với phần qua Phú Gia.', '42% + 0,2% = <b>42,2%</b>'],
          ['Kiểm tra', '', '57,8% + 42,2% = 100%'],
        ])}<h4>Chia lãi và chia cổ tức dùng tỷ lệ khác nhau</h4>${table(['Việc', 'Tập đoàn', 'Cổ đông ngoài'], [['Chia lãi Minh Tâm', '57,8%', '42,2%'], ['Cổ tức Minh Tâm trả', '58%', '42%']])}<ul style="margin-top:10px"><li><b>Chia lãi:</b> tính đến người hưởng cuối cùng, nên nhân theo chuỗi.</li><li><b>Cổ tức:</b> tiền trả thẳng cho người đứng tên cổ phần: Đại An 53%, Phú Gia 5%, cổ đông ngoài 42%.</li></ul><p>Với cổ tức, phần 58% loại với thu nhập của Đại An và Phú Gia, phần 42% ghi giảm NCI (TT202 Điều 9 khoản 2; Điều 30 khoản 1).</p>`)}
        ${nciSoLieu()}${entriesCard(['E15a', 'E15'])}
        ${(() => { /* v105 (Ngo Ba Hung 2026-12-09): hoi theo nam dang xem */ const vc = e => -['411', '421', ...PL_TK].reduce((s, a) => s + (D.tb[year][e][a] || 0), 0), tl = e => 1 - D.so_huu[e].bieu_quyet, urp = D.ic[year].held_close * 0.16, b = tl('B') * (vc('B') - urp), c = tl('C') * vc('C'); return quiz('q-nci', `Cuối ${year}, vốn chủ Cát Tường ${fmt(vc('B'))}, lãi chưa thực hiện sau thuế ${fmt(urp)}; vốn chủ Đông Hải ${fmt(vc('C'))}. Phần NCI của riêng hai đơn vị này (${pcVN(tl('B'))} Cát Tường, ${pcVN(tl('C'))} Đông Hải) là bao nhiêu?`, Math.round((b + c) * 100) / 100, `
Bước 1. Cát Tường là bên bán nên trừ lãi chưa thực hiện khỏi vốn chủ: ${fmt(vc('B'))} − ${fmt(urp)} = ${fmt(vc('B') - urp)}.
Bước 2. Phần NCI tại Cát Tường: ${pcVN(tl('B'))} × ${fmt(vc('B') - urp)} = ${fmt(b)}.
Bước 3. Đông Hải không bán hàng nội bộ nên không phải trừ: ${pcVN(tl('C'))} × ${fmt(vc('C'))} = ${fmt(c)}.
Bước 4. Cộng lại: ${fmt(b)} + ${fmt(c)} = ${fmt(b + c)}.
NCI trên báo cáo tình hình tài chính còn gồm các công ty con khác. Căn cứ: TT202 Điều 22; Điều 26 khoản 1.`); })()}`; } },
  { t: 'Công ty liên kết', r: () => `<div class="card"><h2>Công ty liên kết: phương pháp vốn chủ</h2><p>Chỉ điều chỉnh một dòng: giá trị khoản đầu tư (TT202 Điều 62 khoản 1, khoản 3 điểm a; Điều 65).</p>
      ${(() => { const e = ASSOC[0], x = D.lien_ket[e], T = pcVN(x.ty_le), YS = YEARS.filter(y => y <= year), b = []; let g = x.gia_goc;
        YS.forEach(y => { const l = x.lntt[y] * x.ty_le, c = x.co_tuc[y] * x.ty_le; b.push([`Cộng phần lãi năm ${y}`, `${short(e)} lãi sau thuế ${soVN(x.lntt[y])}.`, [`${T} × ${soVN(x.lntt[y])} = ${soVN(l)}`, `${soVN(g)} + ${soVN(l)} = <b>${soVN(g + l)}</b>`]]); g += l;
          b.push([`Trừ cổ tức nhận năm ${y}`, c ? 'Liên kết đã quyết định chia trong năm, Đại An có quyền nhận, nên khoản đầu tư giảm. Không cần đợi tiền về. Không ghi vào thu nhập.' : 'Năm này không chia cổ tức, số giữ nguyên.', c ? [`${T} × ${soVN(x.co_tuc[y])} = ${soVN(c)}`, `${soVN(g)} − ${soVN(c)} = <b>${soVN(g - c)}</b>`] : []]); g -= c; });
        return `<h4>Ví dụ ${short(e)}: tính từng bước</h4>${buocTinh([['Bắt đầu từ giá gốc', `Đại An nắm ${T}. Lấy ở tài khoản 222 trên sổ riêng của Đại An.`, `<b>${soVN(x.gia_goc)}</b>`], ...b])}<p>LTTM ${soVN(x.lttm)} của ${short(e)} nằm sẵn trong giá trị đầu tư và không phân bổ, khác với công ty con.</p><h4>Tất cả công ty liên kết</h4>`; })()}
      ${(() => { const sh = (e, y) => D.lien_ket[e].lntt[y] * D.lien_ket[e].ty_le, dv = (e, y) => D.lien_ket[e].co_tuc[y] * D.lien_ket[e].ty_le; const YS = YEARS.filter(y => y <= year); /* v105 (Ngo Ba Hung 2026-12-09): chi hien den nam dang xem, nam 2026 khong lo so 2027 */ const rows = ASSOC.map(e => [short(e) + ' (' + pcVN(D.lien_ket[e].ty_le) + ')', D.lien_ket[e].gia_goc, ...YS.flatMap(y => [sh(e, y), -dv(e, y)]), D.lien_ket[e].gia_goc + YS.reduce((s, y) => s + sh(e, y) - dv(e, y), 0)]); return table(['Giá trị đầu tư', 'Giá gốc', ...YS.flatMap(y => ['Phần lãi ' + y, 'Cổ tức ' + y]), 'Cuối ' + year], [...rows, ['Cộng', ...rows[0].slice(1).map((_, i) => rows.reduce((t, r) => t + r[i + 1], 0))]], true); })()}
      ${(() => { /* v132 (Ngo Ba Hung 2026-12-22): neu nguon gia goc, LNST, co tuc va cach ra LTTM */ const YS = YEARS.filter(y => y <= year), na = e => -(D.so_du_ngay_mua[e]['411'] + D.so_du_ngay_mua[e]['421']);
        return `<h4>Các số trên lấy ở đâu</h4>${table(['Công ty', 'Ai nắm, giá gốc trên sổ riêng', ...YS.flatMap(y => ['LNST ' + y, 'Cổ tức chia ' + y])], ASSOC.map(e => { const x = D.lien_ket[e]; return [short(e), `<span style="font-family:var(--sans);white-space:normal;display:block;min-width:150px;text-align:left">${D.so_huu[e].ben_giu.map(h => `${short(h.dv)} ${pcVN(h.ty_le)}: ${soVN(h.gia_tri)} (TK ${h.tk})`).join('<br>')}</span>`, ...YS.flatMap(y => [x.lntt[y], x.co_tuc[y]])]; }))}
        <ul style="margin-top:10px"><li><b>Giá gốc:</b> ${wpTag('23700.T02')}. Khoản nào đơn vị ghi ở 228 thì bút toán E00 đã chuyển sang 222.</li><li><b>LNST và cổ tức:</b> BCTC riêng của từng công ty liên kết, tính 100% (${wpTag('23700.T04')}).</li><li><b>Phần lãi ở bảng trên</b> = LNST × tổng tỷ lệ. <b>Phần cổ tức</b> tính tương tự.</li></ul>
        <h4>LTTM nằm trong giá gốc tính thế nào</h4>${'<p class="tinh">LTTM = Giá gốc − Tỷ lệ × Tài sản thuần ngày mua</p>' + table(['Công ty', 'Phép tính', 'Làm tròn'], ASSOC.map(e => { const x = D.lien_ket[e]; return [short(e), `${soVN(x.gia_goc)} − ${pcVN(x.ty_le)} × ${soVN(na(e))} = ${soVN(x.gia_goc - x.ty_le * na(e))}`, x.lttm]; }))}<p style="margin-top:10px">Tài sản thuần là vốn góp cộng 421 của công ty liên kết tại 31/12/2025, giả định giá trị hợp lý bằng giá trị ghi sổ. LTTM chỉ để theo dõi, không ghi bút toán riêng (TT202 Điều 62 khoản 3 điểm a).</p>`; })()}
      <h4>Nguyên tắc nào áp dụng khi nào</h4>${GO('222, 515 của đơn vị đang nắm khoản đầu tư. Sổ của công ty liên kết không bị sửa.')}${table(['Khi nào', 'Nguyên tắc', 'Ghi vào đâu', 'Căn cứ TT202'], [
        ['<b>Một lần, năm mua</b>', 'Ghi ban đầu theo giá gốc', 'BS: 222', 'Điều 62 khoản 1, 3'],
        ['', 'Tính LTTM một lần. LTTM nằm trong 222, các năm sau không phân bổ', 'Không có bút toán riêng', 'Điều 62 khoản 3 điểm a'],
        ['', 'Mua rẻ: ghi lãi ngay trong năm mua', 'Nợ 222 (BS), Có LK (PL, mã số 27)', 'Điều 62 khoản 3 điểm b'],
        ['<b>Mỗi năm</b>', 'Ghi phần lãi, lỗ năm nay. Năm mua chỉ tính từ ngày mua', 'Lãi: Nợ 222 (BS), Có LK (PL, mã số 27). Lỗ: ngược lại', 'Điều 62 khoản 1; Điều 66 khoản 1'],
        ['', 'Kiểm tra liên kết có cùng kỳ, cùng chính sách; xem khoản đầu tư có bị giảm giá trị', 'Khác kỳ, khác chính sách: sửa số lãi của liên kết trước, rồi mới nhân tỷ lệ. Khoản đầu tư giảm giá trị: ghi thêm lỗ, giảm 222 (BS)', 'Điều 62 khoản 5, 6, 9'],
        ['<b>Từ năm thứ hai</b>', 'Ghi lại số lũy kế các năm trước, vì bút toán hợp nhất không vào sổ đơn vị', 'Nợ 222 (BS), Có 421 (BS). Số đã trừ cổ tức các năm trước', 'Điều 65 khoản 1'],
        ['<b>Chỉ khi phát sinh</b>', 'Có quyền nhận cổ tức', 'Nợ 515 (PL), Có 222 (BS)', 'Điều 66 khoản 1 điểm d, h'],
        ['', 'Ngày mua, tài sản của liên kết có giá trị hợp lý cao hơn sổ: phân bổ phần chênh mỗi năm đến hết', 'Nợ LK (PL, mã số 27), Có 222 (BS)', 'Điều 62 khoản 3 điểm c; Điều 66 khoản 1 điểm d'],
        ['', 'Vốn chủ của liên kết đổi mà không qua lãi, lỗ (tỷ giá, đánh giá lại)', 'Chỉ BS. Tăng: Nợ 222, Có 413 (tỷ giá) hoặc 412 (đánh giá lại). Giảm: ngược lại', 'Điều 65 khoản 2, 3; Điều 66 khoản 2'],
        ['', 'Mua bán có lãi với liên kết: hoãn lãi trong năm bán, ghi lại khi hàng bán ra ngoài', 'Xem phần Mua bán với công ty liên kết', 'Điều 67'],
        ['', 'Lỗ vượt giá trị đầu tư: ghi đến 0 rồi dừng', 'Theo dõi ngoài sổ phần chưa ghi', 'Điều 62 khoản 8'],
        ['', 'Không còn là liên kết: dừng vốn chủ từ ngày đó', 'Xem bài Đổi trạng thái', 'Điều 63']])}
      ${(() => { /* v124 (Ngo Ba Hung 2026-12-20): noi ro ve BS, ve PL cua E16 va duong sang 421 */ const e = ASSOC[0], x = D.lien_ket[e], l = x.lntt[year] * x.ty_le, tong = entryAmt(year, 'E16', '222'), dau = year === YEARS[0], cu = dau ? 0 : entryAmt(year, 'E16a', '222'), ct = dau ? 0 : -entryAmt(year, 'E17', '222');
        return `<h4>Một bút toán, một vế BS và một vế PL</h4><p>Bút toán E16 cộng phần lãi của ${short(e)} năm ${year} (${soVN(l)}) có hai vế nằm ở hai báo cáo khác nhau:</p>`
        + table(['Vế', 'Tài khoản', 'Lên báo cáo', 'Chỉ tiêu', short(e) + ' ' + year], [['Nợ', '222 – Đầu tư vào công ty liên kết', 'BS', 'Đầu tư vào công ty liên doanh, liên kết (mã số 262)', l], ['Có', 'LK – Phần lãi trong công ty liên kết', 'PL', 'Phần lãi hoặc lỗ trong công ty liên doanh, liên kết (mã số 27)', l]])
        + `<p><b>LK không phải tài khoản.</b> Đó là ký hiệu của bài cho chỉ tiêu mã số 27 trên báo cáo kết quả kinh doanh hợp nhất (PL). Mã số theo TT43/2026; mẫu cũ của TT202 là mã số 24. Chỉ tiêu này chỉ có trên báo cáo hợp nhất (TT202 Điều 66 khoản 1 điểm e).</p><h4>Vế PL đi vào 421 thế nào</h4><ol class="ds-buoc"><li>LK là một dòng của PL, nằm trong lợi nhuận trước thuế. Phần lãi này đã là lãi sau thuế của liên kết nên không tính thuế lần nữa.</li><li>Nó đi vào lợi nhuận sau thuế của năm.</li><li>Cuối kỳ lợi nhuận sau thuế kết chuyển vào 421, là dòng Lợi nhuận sau thuế chưa phân phối trên BS.</li><li>Kết quả trên BS: tài sản (222) tăng ${soVN(l)}, nguồn vốn (421) tăng ${soVN(l)}. Hai bên vẫn bằng nhau.</li></ol>`
        + (dau ? `<p>Cả sáu liên kết năm ${year}: E16 ghi Nợ 222, Có LK (PL, mã số 27) tổng ${soVN(tong)}.</p>` : `<h4>Năm ${year}: ba bút toán, mỗi bút toán chạm BS hay PL</h4>` + table(['Bút toán', 'Nợ', 'Có', 'Chạm báo cáo', 'Sáu liên kết ' + year], [['E16a – phần lãi các năm trước', '222 (BS)', '421 (BS)', 'Chỉ BS. LK năm trước đã kết chuyển vào 421 nên năm nay ghi thẳng 421 (TT202 Điều 65 khoản 1)', cu], ['E16 – phần lãi năm nay', '222 (BS)', 'LK (PL, mã số 27)', 'BS và PL, sau đó vào 421 qua kết chuyển', tong], ['E17 – cổ tức nhận', '515 (PL)', '222 (BS)', 'PL và BS. Đơn vị đã ghi cổ tức vào doanh thu tài chính, hợp nhất bỏ ra và giảm khoản đầu tư (TT202 Điều 66 khoản 1 điểm d; điểm h do TT43/2026 thêm)', ct]]))
        + `<p>Xem vế 421 năm trước và năm nay ở hộp "Vế 421 nằm ở đâu?" bên dưới.</p>`; })()}</div>${entriesCard(['E16a', 'E16', 'E17'])}
      ${ve421({ tk: 'LK', ten: 'Phần lãi trong công ty liên kết (PL, mã số 27)', nay: ['E16'], truoc: ['E16a'] })}
      ${box('Theo VAS 07', table(['Việc', 'Quy định'], [['Ảnh hưởng đáng kể', 'Từ 20% quyền biểu quyết, trừ khi có quy định hoặc thỏa thuận khác; xét cả đại diện HĐQT, tham gia chính sách, giao dịch quan trọng'], ['BCTC riêng', 'Giá gốc'], ['Hợp nhất', 'Vốn chủ, trừ khi dự kiến thanh lý dưới 12 tháng hoặc bị hạn chế khắt khe dài hạn'], ['Lỗ vượt giá trị đầu tư', 'Ghi đến 0 rồi dừng, trừ khi có nghĩa vụ trả thay; lãi sau đó chỉ ghi khi đã bù hết phần lỗ chưa ghi'], ['Báo cáo khác ngày', 'Điều chỉnh các giao dịch và sự kiện trọng yếu trong khoảng lệch'], ['Trình bày', 'Khoản mục dài hạn riêng; phần lãi, lỗ là khoản mục riêng; danh sách liên kết và tỷ lệ']]) + '<h4>Hai nguồn nói khác nhau về LTTM của liên kết</h4><ul><li><b>VAS 07 đoạn 12 điểm b:</b> phân bổ dần chênh lệch giữa giá gốc và phần sở hữu.</li><li><b>TT202 Điều 62 khoản 3 điểm a:</b> LTTM của liên kết không phân bổ. Bài theo cách này.</li></ul>' + /* v114 (Ngo Ba Hung 2026-12-14): TT43 sua Dieu 66 */ '<h4>Khi nhà đầu tư trả nợ thay cho liên kết</h4><p>Xem hợp đồng, thỏa thuận để biết ai chịu khoản này (TT202 Điều 66 khoản 1 điểm c, TT43/2026 sửa).</p>' + table(['Thỏa thuận', 'Trên BCTC hợp nhất của nhà đầu tư'], [['Nhà đầu tư cam kết gánh lỗ, hoặc không đòi lại khoản trả thay', 'Phần lỗ hoặc khoản trả thay phải chịu ghi vào chi phí. Thông tư không nêu tài khoản'], ['Không cam kết gánh lỗ và liên kết cam kết hoàn trả', 'Khi trả chủ nợ: ghi phải thu từ liên kết, đối ứng tiền đã trả. Khó thu hồi thì trích dự phòng phải thu khó đòi: Nợ 642 / Có 2293']]) + '<h4>Cổ tức đã nhận</h4>' + buocTinh([['Loại khỏi doanh thu tài chính', 'TT202 Điều 66 khoản 1 điểm h, TT43/2026 thêm.', 'Nợ 515 (PL), Có LK – Phần lãi trong công ty liên kết (PL, mã số 27)'], ['Ghi giảm khoản đầu tư', 'TT202 Điều 66 khoản 1 điểm d, g.', 'Nợ LK – Phần lãi trong công ty liên kết (PL, mã số 27), Có 222 (BS)'], ['Gộp hai bút toán', 'Phần lãi trong liên kết triệt tiêu, còn lại như E17.', 'Nợ 515, Có 222']]) + lienKetTruLai() + muaBanLienKet())}
      ${quiz('a-as', 'Liên kết lỗ 5.000, nhà đầu tư giữ 30%, giá trị đầu tư đang 1.200, không có nghĩa vụ trả thay. Ghi nhận phần lỗ bao nhiêu?', 1200, `
Bước 1. Tính phần lỗ theo tỷ lệ: 30% × 5.000 = 1.500.
Bước 2. So với giá trị đầu tư: chỉ còn 1.200, nhà đầu tư không có nghĩa vụ trả thay, nên ghi giảm đến 0 rồi dừng. Ghi 1.200.
Bước 3. Theo dõi ngoài sổ phần lỗ chưa ghi: 1.500 − 1.200 = 300. Khi liên kết có lãi trở lại, bù hết 300 này rồi mới ghi lãi.
Căn cứ: TT202 Điều 62 khoản 8; VAS 07 đoạn 17.`)}` },
  { t: 'Thực hành bảng hợp nhất', r: () => `<div class="card"><h2>Bảng hợp nhất năm ${year}</h2>
      <p>Tắt hoặc bật từng bút toán để xem số hợp nhất thay đổi. Ô được tô màu là số điều chỉnh.</p>
      <h4>Cách đọc các cột</h4><p>Bảng xếp cột như sheet Input Data của RPT-001, bảng hợp nhất tổng trong bộ hồ sơ làm việc.</p><ul><li><strong>Preliminary:</strong> cộng ngang số các đơn vị.</li><li><strong>AJE:</strong> bút toán điều chỉnh lấy từ từng WP khoản mục. Chỉ mục WP ghi cạnh tên bút toán.</li><li><strong>Final</strong> = Preliminary + AJE.</li></ul>
      <button class="btn ghost" data-all="off">Tắt hết</button><button class="btn ghost" data-all="on">Bật hết</button>
      <details class="chon" ${chonMo ? 'open' : ''}><summary>Chọn từng bút toán (${entries().length})</summary>${chonBt()}</details>
      <div id="wsheet"></div>${year === 2027 ? `<h3>Toàn bộ bút toán năm ${year}</h3>${haiBangBt(entries().filter(e => e.dong.some(l => l.no || l.co)))}<p>Hai cột Final là chênh lệch Nợ, Có của từng tài khoản trong cột AJE ở bảng hợp nhất phía trên, khi bật hết bút toán.</p>` : ''}</div>` },
  { t: 'Báo cáo hợp nhất', r: () => {
      const b = D.bao_cao[year], b0 = D.bao_cao[year === 2027 ? 2026 : 2027];
      const nz = l => l.filter(([, v]) => v);
      const sum = l => l.reduce((s, [, v]) => s + v, 0);
      return `<div class="card"><h2>Báo cáo tình hình tài chính hợp nhất 31/12/${year}</h2>${table(['Tài sản', 'Số tiền'], [...nz(b.assets), ['Tổng tài sản', sum(b.assets)]], true)}
        <br>${table(['Nguồn vốn', 'Số tiền'], [...nz(b.liab), ['Tổng nguồn vốn', sum(b.liab)]], true)}</div>
        <div class="card"><h2>Kết quả kinh doanh hợp nhất năm ${year}</h2>${table(['Chỉ tiêu', 'Số tiền'], b.pl)}${year === 2027 ? `<h4>Phần mang sang từ 2026 trong các số của hai báo cáo</h4>${tomMangSang()}<p>Cách cộng từng số: xem thẻ "Mang số chốt 2026 sang 2027" ở bài Cộng ngang.</p>` : ''}</div>
        ${year === 2026 ? `<div class="card"><h2>${chot ? 'Đã chốt số 2026' : 'Chốt số 2026'}</h2><p>Hai báo cáo trên là số cuối cùng của năm 2026. Tổng tài sản bằng tổng nguồn vốn nên có thể chốt. Sau khi chốt, số này là đầu kỳ của năm 2027.</p><button type="button" class="btn" data-chot="1">${chot ? 'Sang năm 2027' : 'Chốt số 2026 và sang năm 2027'}</button></div>` : `<div class="card"><h2>Xong hai năm</h2><p>Bạn đã đi từ cộng ngang đến báo cáo cho cả 2026 và 2027. Bài tiếp theo là phần nâng cao, dùng tình huống riêng.</p></div>`}`; } },
];

const LAB = {"mk": {"cols": ["Bảo Tín", "Cát Tường"], "rows": [["222 – Đầu tư liên kết (BS)", 150, 0], ["228 – Đầu tư khác (BS)", 0, 100], ["111 – Tiền (BS)", -100, -100], ["421 – LNCPP (BS)", -30, 0], ["429 – NCI (BS)", 0, 0], ["LK – Phần lãi liên kết (PL, mã số 27)", -20, 0], ["NCI – Lãi của NCI (PL, mã số 62)", 0, 0], ["221 – Đầu tư công ty con (BS)", 0, 0]], "en": [{"id": "M1", "t": "Make up: phân loại lại", "l": [[0, 100, 0], [1, 0, 100]]}, {"id": "M2", "t": "Make up: tính theo vốn chủ", "l": [[0, 60, 0], [3, 0, 28], [4, 0, 12], [5, 0, 20]]}, {"id": "M3", "t": "NCI trong lãi năm nay", "l": [[6, 6, 0], [4, 0, 6]]}, {"id": "R1", "t": "Revert: đảo vốn chủ của Bảo Tín", "l": [[3, 30, 0], [5, 20, 0], [0, 0, 50]]}, {"id": "R2", "t": "Revert: chuyển giá gốc sang công ty con", "l": [[7, 100, 0], [0, 0, 100]]}], "chk": [["Đầu tư khác còn lại", 1, 0], ["Đầu tư liên kết", 0, 160], ["Phần lãi liên kết (Có)", 5, -20], ["NCI", 4, -18], ["Đầu tư công ty con", 7, 100]]}, "bank": {"cols": ["Khải Hoàn", "Đại An", "Bảo Tín", "Cát Tường", "Đông Hải"], "rows": [["1283 – Cho vay", 860, 0, 0, 0, 0], ["311 – Tiền gửi khách hàng", -500, 0, 0, 0, 0], ["112 – Tiền gửi ngân hàng", 0, 500, 0, 0, 0], ["341 – Vay", 0, 0, -300, -80, -120], ["511 – Thu lãi cho vay", -30, 0, 0, 0, 0], ["515 – Lãi tiền gửi", 0, -25, 0, 0, 0], ["635 – Chi phí lãi vay", 0, 0, 30, 0, 0], ["632 – Giá vốn (trả lãi tiền gửi)", 25, 0, 0, 0, 0], ["138 – Lãi dự thu", 12, 0, 0, 0, 0], ["335 – Lãi dự trả", 0, 0, -12, 0, 0]], "en": [{"id": "B1", "t": "Tiền gửi của Đại An", "l": [[1, 500, 0], [2, 0, 500]]}, {"id": "B2", "t": "Khoản vay nội bộ", "l": [[3, 380, 0], [0, 0, 380]]}, {"id": "B3", "t": "Lãi cho vay", "l": [[4, 30, 0], [6, 0, 30]]}, {"id": "B4", "t": "Lãi tiền gửi", "l": [[5, 25, 0], [7, 0, 25]]}, {"id": "B5", "t": "Lãi dự thu, dự trả", "l": [[9, 12, 0], [8, 0, 12]]}], "chk": [["Tiền gửi khách hàng", 1, 0], ["Tiền gửi ngân hàng", 2, 0], ["Cho vay còn lại", 0, 480], ["Vay còn lại", 3, -120], ["Thu lãi cho vay", 4, 0], ["Lãi tiền gửi", 5, 0], ["Lãi dự thu", 8, 0]]}, "dp": {"cols": ["Đại An"], "rows": [["2293 – Dự phòng phải thu", -100], ["2292 – Dự phòng đầu tư", -200], ["642 – Chi phí quản lý", 100], ["635 – Chi phí tài chính", 200], ["821 – Chi phí thuế", 0], ["347 – Thuế hoãn lại phải trả", 0]], "en": [{"id": "D1", "t": "Hoàn dự phòng phải thu", "l": [[0, 100, 0], [2, 0, 100]]}, {"id": "D2", "t": "Thuế của dự phòng phải thu", "l": [[4, 20, 0], [5, 0, 20]]}, {"id": "D3", "t": "Hoàn dự phòng đầu tư", "l": [[1, 200, 0], [3, 0, 200]]}, {"id": "D4", "t": "Thuế của dự phòng đầu tư", "l": [[4, 40, 0], [5, 0, 40]]}], "chk": [["Dự phòng phải thu", 0, 0], ["Dự phòng đầu tư", 1, 0], ["Chi phí quản lý", 2, 0], ["Chi phí tài chính", 3, 0], ["Thuế hoãn lại phải trả", 5, -60]]}, "ct": {"cols": ["Trường Sơn", "Đại An"], "rows": [["154 – Chi phí dở dang", 200, 0], ["241 – XDCB dở dang", 0, 1000], ["511 – Doanh thu", -1000, 0], ["632 – Giá vốn", 900, 0], ["243 – Tài sản thuế hoãn lại", 0, 0], ["821 – Chi phí thuế", 0, 0], ["217 – Bất động sản đầu tư", 0, 800], ["2147 – Hao mòn BĐS đầu tư", 0, -300], ["211 – Nguyên giá TSCĐ", 0, 0], ["2141 – Hao mòn TSCĐ", 0, 0]], "en": [{"id": "C1", "t": "Doanh thu nội bộ và lãi trong XDCB", "l": [[2, 1000, 0], [3, 0, 900], [1, 0, 100]]}, {"id": "C2", "t": "Thuế hoãn lại", "l": [[4, 20, 0], [5, 0, 20]]}, {"id": "C3", "t": "BĐS đầu tư thành TSCĐ", "l": [[8, 800, 0], [7, 300, 0], [6, 0, 800], [9, 0, 300]]}], "chk": [["XDCB dở dang", 1, 900], ["Doanh thu", 2, 0], ["Tài sản thuế hoãn lại", 4, 20], ["Bất động sản đầu tư", 6, 0], ["Nguyên giá TSCĐ", 8, 800]]}};
const labOff = new Set();
function labSheet(k) {
  const L = LAB[k], on = L.en.filter(e => !labOff.has(k + e.id));
  const val = L.rows.map((r, i) => { let a = 0; on.forEach(e => e.l.forEach(l => { if (l[0] === i) a += l[1] - l[2]; })); return [r, a, r.slice(1).reduce((s, x) => s + x, 0) + a]; });
  return table(['Tài khoản', ...L.cols, 'Bút toán', 'Hợp nhất'], val.map(([r, a, v]) => [...r, a, v])) + '<br>' + table(['Kiểm tra', 'Số hiện tại', 'Phải bằng', ''], L.chk.map(c => [c[0], val[c[1]][2], c[2], val[c[1]][2] === c[2] ? '✓' : '✗']));
}
const labHtml = k => box('Tự bật tắt bút toán', `<div class="toggles">${LAB[k].en.map(e => `<label><input type="checkbox" data-lab="${k}" data-lid="${e.id}" ${labOff.has(k + e.id) ? '' : 'checked'}> <span>${e.id}. ${e.t}</span></label>`).join('')}</div><div id="lab-${k}">${labSheet(k)}</div>`);
const CALC = {
  fx: { f: [['Tài sản (USD)', 1000], ['Nợ phải trả (USD)', 400], ['Vốn góp (USD)', 500], ['Tỷ giá cuối kỳ', 25], ['Tỷ giá bình quân', 24], ['Tỷ giá lịch sử', 20], ['NCI (%)', 20]],
    run: ([a, n, v, c, b, h, p]) => { const ts = (a - n) * c, vg = v * h, ln = (a - n - v) * b, cl = ts - vg - ln; return table(['Khoản', 'Triệu VND'], [['Tài sản thuần', ts], ['Vốn góp', vg], ['Lợi nhuận năm nay', ln], ['Chênh lệch quy đổi', cl], ['Phần của NCI', cl * p / 100]]); } },
  nci: { f: [['Lãi trước ngày đổi', 100], ['Lãi sau ngày đổi', 200], ['Cổ tức (sau ngày đổi)', 50], ['NCI trước (%)', 40], ['NCI sau (%)', 30]],
    run: ([x, y, d, p, q]) => table(['Khoản', 'Phần NCI'], [['Lãi trước ngày đổi', x * p / 100], ['Lãi sau ngày đổi', y * q / 100], ['Cổ tức', -d * q / 100], ['Ảnh hưởng tới NCI', x * p / 100 + y * q / 100 - d * q / 100]]) } };
CALC.dp = { f: [['Dự phòng đã hoàn đến đầu năm', 100], ['Số dư cuối năm', 70], ['Thuế suất (%)', 20]],
  run: ([o, c, t]) => table(['Dòng bút toán', 'Nợ', 'Có'], [['2293 – Dự phòng phải thu', c, 0], ['642 – Chi phí quản lý', o - c, 0], ['421 – LNCPP', 0, o], ['421 – Thuế năm trước', o * t / 100, 0], ['821 – Chi phí thuế', 0, (o - c) * t / 100], ['347 – Thuế hoãn lại phải trả', 0, c * t / 100]]) };
const calV = {};
const calcOut = k => CALC[k].run(CALC[k].f.map((f, i) => (calV[kN(k)] || {})[i] ?? f[1]));
const calcHtml = k => box('Tự đổi số', `<div class="toggles">${CALC[k].f.map((f, i) => `<label style="justify-content:space-between;align-items:center"><span>${f[0]}</span><input type="number" step="any" style="width:90px" data-cal="${k}" data-ci="${i}" value="${(calV[kN(k)] || {})[i] ?? f[1]}"></label>`).join('')}</div><div id="cal-${k}">${calcOut(k)}</div>`);
const XT = {"acc": ["111", "113", "1283", "1283NB", "131", "133", "138", "154", "156", "211", "214", "2141", "2147", "217", "221", "222", "228", "2292", "2293", "241", "243", "279", "311", "331", "333", "3334", "335", "338", "341", "341NB", "347", "411", "4112", "4118", "413", "421", "429", "511", "515", "632", "635", "642", "821", "LK", "NCI"], "names": {"111": "Tiền", "113": "Tiền đang chuyển", "131": "Phải thu khách hàng", "156": "Hàng tồn kho", "1283NB": "Cho vay nội bộ", "211": "Nguyên giá TSCĐ", "214": "Hao mòn lũy kế", "221": "Đầu tư công ty con", "222": "Đầu tư vào công ty liên kết", "243": "Tài sản thuế hoãn lại", "279": "Lợi thế thương mại", "331": "Phải trả người bán", "3334": "Thuế TNDN phải nộp", "341": "Vay ngoài tập đoàn", "341NB": "Vay nội bộ", "411": "Vốn góp của chủ sở hữu", "421": "Lợi nhuận chưa phân phối (trước kết chuyển kỳ này)", "429": "Lợi ích cổ đông không kiểm soát", "511": "Doanh thu", "515": "Doanh thu tài chính", "632": "Giá vốn hàng bán", "635": "Chi phí tài chính", "642": "Chi phí bán hàng và quản lý", "LK": "Phần lãi trong công ty liên kết", "821": "Chi phí thuế TNDN", "NCI": "LNST phân bổ cho cổ đông không kiểm soát", "154": "Chi phí dở dang", "241": "XDCB dở dang", "1283": "Cho vay", "311": "Tiền gửi khách hàng, vay ngắn hạn", "413": "Chênh lệch quy đổi", "4112": "Thặng dư vốn", "4118": "Vốn khác", "228": "Đầu tư khác", "112": "Tiền gửi ngân hàng", "133": "Thuế phải thu", "138": "Phải thu khác", "333": "Thuế phải nộp", "335": "Chi phí phải trả", "338": "Phải trả khác", "2293": "Dự phòng phải thu", "2292": "Dự phòng đầu tư", "347": "Thuế hoãn lại phải trả", "217": "Bất động sản đầu tư", "2147": "Hao mòn BĐS đầu tư", "2141": "Hao mòn TSCĐ"}, "cols": ["Đại An", "Bảo Tín", "Cát Tường", "Đông Hải", "Giao dịch mới", "Khải Hoàn", "Trường Sơn", "Hoàng Mai", "Liên Minh", "Kiến An", "Quang Minh"], "tb": [[2322.0, 0, 0, 1000.0, 1900, 0, 0, 0, 2450, 6900, -2050, 0, 0, 0, 8500, 1000, 0, 0, 0, 0, 0, 0, 0, -1880.0, 0, -42.0, 0, 0, -3000, 0, 0, -12000, 0, 0, 0, -4020.0, 0, -9800, -320.0, 7650, 240, 940, 210.0, 0, 0], [1248.0, 0, 0, 0, 1200, 0, 0, 0, 1100, 4600, -1620, 0, 0, 0, 1500, 0, 0, 0, 0, 0, 0, 0, 0, -900, 0, -28.0, 0, 0, -1200, 0, 0, -4000, 0, 0, 0, -1280.0, 0, -6500, -60.0, 4850, 100, 850, 140.0, 0, 0], [3374.0, 0, 0, 0, 1200.0, 0, 0, 0, 290, 4650, -1600, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -900, 0, -34.0, 0, 0, -1000, -1000.0, 0, -3000, 0, 0, 0, -1300.0, 0, -6600, 0, 4960, 160, 630, 170.0, 0, 0], [544.0, 0, 0, 0, 600, 0, 0, 0, 700, 2350, -810, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -550, 0, -14.0, 0, 0, -400, 0, 0, -2000, 0, 0, 0, -140.0, 0, -2800, 0, 2000, 30, 420, 70.0, 0, 0], [-7900, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -300, 800, 5830, 1050, 100, -200, -100, 1000, 0, 0, 0, -300, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -30, 0, 0, -260, 0, 230, 100, 0, -20, 0], [1500, 0, 1000, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1700, 0, 0, 0, 0, 0, 0, 0, 0, -600, 0, 0, 0, -100, 0, -200, 0, 60, 0, 20, 20, 0, 0], [550, 0, 0, 0, 300, 0, 0, 200, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -400, 0, 0, 0, 0, 0, 0, 0, -200, 0, 0, 0, -50, 0, -4500, 0, 4050, 0, 30, 20, 0, 0], [400, 0, 0, 0, 0, 0, 0, 0, 0, 600, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -400, 0, 0, -400, 0, 0, -100, 0, 0, -300, 0, 176, 0, 0, 24, 0, 0], [1250, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1000, 0, 0, 0, 50, 0, -600, 0, 225, 0, 0, 75, 0, 0], [5500, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -5000, -500, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [750, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -500, 0, 0, 0, -150, 0, -300, 0, 180, 0, 0, 20, 0, 0]], "en": [{"id": "X0", "t": "Các bút toán cơ bản gộp sẵn", "w": "Gộp sẵn các bút toán cơ bản của bộ số nhỏ này.", "l": [["411", 9000, 0], ["421", 1882.0, 0], ["221", 0, 10000], ["279", 800.0, 0], ["429", 0, 2450.0], ["642", 100.0, 0], ["511", 1200, 0], ["632", 0, 1250.0], ["821", 10.0, 0], ["156", 0, 50.0], ["243", 10.0, 0], ["113", 20, 0], ["131", 0, 200], ["331", 180, 0], ["341NB", 1000, 0], ["1283NB", 0, 1000], ["515", 380.0, 0], ["635", 0, 80], ["NCI", 328.0, 0], ["222", 300.0, 0], ["LK", 0, 180.0]]}, {"id": "X1", "t": "Loại trừ đầu tư vào Khải Hoàn", "w": "Đại An sở hữu 100%.", "l": [["411", 600, 0], ["221", 0, 600]]}, {"id": "X2", "t": "Loại trừ đầu tư vào Trường Sơn", "w": "Đại An sở hữu 100%.", "l": [["411", 200, 0], ["221", 0, 200]]}, {"id": "X3", "t": "Loại trừ đầu tư vào Hoàng Mai", "w": "Đại An sở hữu 80%, NCI 20% × 400.", "l": [["411", 400, 0], ["221", 0, 320], ["429", 0, 80]]}, {"id": "X4", "t": "NCI của chênh lệch quy đổi", "w": "20% × 100.", "l": [["413", 20, 0], ["429", 0, 20]]}, {"id": "X5", "t": "NCI trong lợi nhuận Hoàng Mai", "w": "20% × 100.", "l": [["NCI", 20, 0], ["429", 0, 20]]}, {"id": "X6", "t": "Tiền gửi của Đại An tại Khải Hoàn", "w": "Theo từng khế ước.", "l": [["311", 500, 0], ["111", 0, 500]]}, {"id": "X7", "t": "Khải Hoàn cho Bảo Tín vay", "w": "Phần còn lại 620 là cho vay ra ngoài.", "l": [["341", 380, 0], ["1283", 0, 380]]}, {"id": "X8", "t": "Lãi Khải Hoàn cho Bảo Tín vay", "w": "Khải Hoàn ghi vào doanh thu ngân hàng.", "l": [["511", 30, 0], ["635", 0, 30]]}, {"id": "X9", "t": "Lãi tiền gửi của Đại An", "w": "Chi phí lãi của ngân hàng nằm ở giá vốn.", "l": [["515", 25, 0], ["632", 0, 25]]}, {"id": "X10", "t": "Doanh thu công trình nội bộ", "w": "Lãi 100 phải loại khỏi XDCB.", "l": [["511", 1000, 0], ["632", 0, 900], ["241", 0, 100]]}, {"id": "X11", "t": "Thuế của lãi chưa thực hiện", "w": "100 × 20%.", "l": [["243", 20, 0], ["821", 0, 20]]}, {"id": "X12", "t": "Công nợ Trường Sơn và Đại An", "w": "Hai bên đã khớp.", "l": [["331", 300, 0], ["131", 0, 300]]}, {"id": "X13", "t": "Loại trừ đầu tư vào Liên Minh", "w": "Giá 600 cho 60%, NCI 40% × 1.000.", "l": [["411", 1000, 0], ["221", 0, 600], ["429", 0, 400]]}, {"id": "X14", "t": "Mua thêm 10% Liên Minh ngày 1/7", "w": "10% × 1.100, giá đúng 110 nên không có chênh lệch.", "l": [["429", 110, 0], ["221", 0, 110]]}, {"id": "X15", "t": "NCI trong lãi Liên Minh", "w": "40% × 100 + 30% × 200.", "l": [["NCI", 100, 0], ["429", 0, 100]]}, {"id": "X16", "t": "Cổ tức Liên Minh", "w": "Đại An nhận 35, NCI 15.", "l": [["515", 35, 0], ["429", 15, 0], ["421", 0, 50]]}, {"id": "X17", "t": "Make up: phân loại 5% Mỹ Hòa", "w": "Cát Tường đang ghi 228.", "l": [["222", 100, 0], ["228", 0, 100]]}, {"id": "X18", "t": "Make up: vốn chủ phần Cát Tường", "w": "Lãi trước 40, năm nay 20.", "l": [["222", 60, 0], ["421", 0, 28], ["429", 0, 12], ["LK", 0, 20]]}, {"id": "X19", "t": "NCI trong phần lãi Mỹ Hòa", "w": "30% × 20.", "l": [["NCI", 6, 0], ["429", 0, 6]]}, {"id": "X20", "t": "Vốn chủ phần 25% của Đại An", "w": "Lãi 300, năm nay 100.", "l": [["222", 300, 0], ["421", 0, 200], ["LK", 0, 100]]}, {"id": "X21", "t": "Hoa Sen: phần còn lại theo vốn chủ", "w": "Lãi bán trên hợp nhất còn 100.", "l": [["222", 200, 0], ["515", 100, 0], ["421", 0, 300]]}, {"id": "X22", "t": "Loại trừ đầu tư vào Kiến An", "w": "Có LTTM 400 và chênh lệch khác 50.", "l": [["411", 2800, 0], ["4112", 350, 0], ["279", 400, 0], ["421", 50, 0], ["221", 0, 3600]]}, {"id": "X23", "t": "Phân bổ LTTM Kiến An", "w": "400 / 10 năm.", "l": [["642", 40, 0], ["279", 0, 40]]}, {"id": "X24", "t": "Cổ tức cổ phiếu của Kiến An", "w": "70% × 1.000.", "l": [["411", 700, 0], ["4118", 0, 700]]}, {"id": "X25", "t": "NCI trong vốn Kiến An", "w": "30% × 5.000 và 30% × 500.", "l": [["411", 1500, 0], ["4112", 150, 0], ["429", 0, 1650]]}, {"id": "X26", "t": "Revert: đảo vốn chủ Bảo Tín tại Quang Minh", "w": "Quang Minh đã hợp nhất toàn bộ. 30 năm trước, 20 năm nay.", "l": [["421", 30, 0], ["LK", 20, 0], ["222", 0, 50]]}, {"id": "X27", "t": "Phân loại phần gốc của Bảo Tín", "w": "Giá gốc 100 chuyển sang đầu tư công ty con.", "l": [["221", 100, 0], ["222", 0, 100]]}, {"id": "X28", "t": "Loại trừ đầu tư vào Quang Minh", "w": "Cát Tường 400 và Bảo Tín 100.", "l": [["411", 500, 0], ["221", 0, 500]]}, {"id": "X29", "t": "NCI gián tiếp tại Quang Minh", "w": "30% × 80% = 24% trên lãi 150 và 100.", "l": [["421", 36, 0], ["NCI", 24, 0], ["429", 0, 60]]}, {"id": "X30", "t": "Hoàn dự phòng phải thu nội bộ", "w": "Đại An trích cho khoản phải thu Cát Tường.", "l": [["2293", 100, 0], ["642", 0, 100]]}, {"id": "X31", "t": "Hoàn dự phòng đầu tư vào công ty con", "w": "Đại An trích cho khoản đầu tư Bảo Tín.", "l": [["2292", 200, 0], ["635", 0, 200]]}, {"id": "X32", "t": "Thuế hoãn lại của hai khoản dự phòng", "w": "300 × 20%.", "l": [["821", 60, 0], ["347", 0, 60]]}, {"id": "X33", "t": "BĐS đầu tư thành TSCĐ", "w": "Bảo Tín thuê nên tập đoàn tự sử dụng, không là BĐS đầu tư trên hợp nhất (VAS 05 đoạn 12).", "l": [["211", 800, 0], ["2147", 300, 0], ["217", 0, 800], ["2141", 0, 300]]}], "chk": [["Đầu tư công ty con còn lại", "221", 0], ["Đầu tư khác của Cát Tường vào Mỹ Hòa", "228", 0], ["Vốn góp bằng vốn công ty mẹ", "411", -12000], ["Đầu tư liên kết", "222", 2860], ["NCI trên báo cáo tình hình tài chính", "429", -4673], ["LTTM", "279", 1160.0], ["Vốn khác của Kiến An", "4118", -700], ["Phải thu ngoài tập đoàn", "131", 4700], ["Tiền gửi khách hàng ngoài tập đoàn", "311", -1200], ["Cho vay ra ngoài tập đoàn", "1283", 620], ["XDCB dở dang", "241", 900], ["Phải thu khác", "138", 0], ["Thuế hoãn lại phải trả tăng thêm", "347", -60], ["Bất động sản đầu tư", "217", 0]]};

// v97: bang NCI theo tung tinh huong cua bai Hop nhat mo rong (nguon so cho cau a-x1)
const X_NHOM = [['Phần cơ bản (bộ số nhỏ)', ['X0']], ['Hoàng Mai', ['X3', 'X4', 'X5']], ['Liên Minh', ['X13', 'X14', 'X15', 'X16']], ['Mỹ Hòa (liên kết, phần NCI qua Cát Tường)', ['X18', 'X19']], ['Kiến An', ['X25']], ['Quang Minh', ['X29']]];
function xNciBang() {
  const nci = e => e.l.filter(l => l[0] === '429').reduce((t, l) => t + l[2] - l[1], 0);
  const rows = [];
  X_NHOM.forEach(([ten, ids]) => { const en = ids.map(id => XT.en.find(e => e.id === id)).filter(e => e && nci(e)); en.forEach((e, i) => rows.push([i ? '' : ten, e.id + '. ' + e.t, e.w, nci(e)])); rows.push(['', 'Cộng ' + ten, '', en.reduce((t, e) => t + nci(e), 0)]); });
  const tong = XT.en.reduce((t, e) => t + nci(e), 0);
  return box('NCI theo từng tình huống (bút toán ghi 429)', '<ul><li><b>Số dương:</b> ghi Có 429, NCI tăng.</li><li><b>Số âm:</b> ghi Nợ 429, NCI giảm.</li><li>Bảng tính theo bộ số khi bật hết bút toán.</li></ul>' + table(['Tình huống', 'Bút toán', 'Diễn giải', 'NCI'], [...rows, ['Tổng NCI trên báo cáo tình hình tài chính', '', '', tong]]));
}
const xoff = new Set();
function xSheet() {
  const on = XT.en.filter(e => !xoff.has(e.id));
  const val = {};
  const rows = XT.acc.map((a, i) => {
    const cols = XT.tb.map(c => c[i]);
    let adj = 0;
    on.forEach(e => e.l.forEach(l => { if (l[0] === a) adj += l[1] - l[2]; }));
    const v = cols.reduce((s, x) => s + x, 0) + adj;
    val[a] = v;
    return [`${a} – ${XT.names[a] || a}`, ...cols, adj, v];
  });
  const tot = Object.values(val).reduce((s, x) => s + x, 0);
  const chk = [['Tổng Nợ trừ Có', tot, 0], ...XT.chk.map(c => [c[0], val[c[1]], c[2]])];
  return table(['Tài khoản', ...XT.cols, 'Bút toán', 'Hợp nhất'], rows) + '<br>' + table(['Kiểm tra', 'Số hiện tại', 'Phải bằng', ''], chk.map(c => [c[0], c[1], c[2], Math.abs(c[1] - c[2]) < 1e-6 ? '✓' : '✗']));
}
const BT = [];
const pickAns = {};
function bt(title, why, lines) {
  BT.push({ title, lines });
  return `<div class="entry"><h3>${title}</h3>${danDatBai(title)}${whyHtml(why)}${noiGhiBai(title)}${table(['Tài khoản', 'Nợ', 'Có'], lines)}</div>`; // v59b
}
const box = (h, inner) => `<div class="card"><h3>${h}</h3>${inner}</div>`;
// v107 (Ngo Ba Hung 2026-12-09): ve 421 cua but toan vao tai khoan PL. Nam dau: qua ket chuyen loi nhuan; nam sau: but toan "cac nam truoc" ghi thang 421
const ve421 = ({ tk, ten, nay, truoc, them = '' }) => {
  const dau = YEARS[0], ids = a => a.join(', '), anh = (y, a) => -a.reduce((s, id) => s + entryAmt(y, id, tk), 0);
  if (year === dau) {
    const h = D.hop_nhat[dau], lai = -D.tai_khoan.filter(a => a.nhom === 'PL').reduce((s, a) => s + h[a.ma], 0), co421 = -h['421'];
    return box('Vế 421 nằm ở đâu?', `<p>Bút toán ${ids(nay)} ghi vào ${tk} – ${ten}, là tài khoản kết quả kinh doanh, nên năm ${dau} không thấy vế 421. Nó vào 421 theo ba bước:</p><ol class="ds-buoc"><li>Cuối kỳ, mọi tài khoản kết quả kinh doanh kết chuyển vào lợi nhuận: ${/^\d/.test(tk) ? `trên sổ là ${tk} sang 911, rồi 911 sang 421` : `${tk} là mã riêng của sổ hợp nhất, không có trên sổ đơn vị, nhưng cũng là một dòng của kết quả kinh doanh hợp nhất nên vào lợi nhuận như các tài khoản khác`}.</li><li>Bảng hợp nhất không ghi bút toán kết chuyển này.</li><li>Thay vào đó, dòng Lợi nhuận sau thuế chưa phân phối ở bài Báo cáo hợp nhất = số dư 421 + lãi năm nay.</li></ol>`
      + table(['Khoản', 'Số năm ' + dau], [['Số dư Có 421 trước khi cộng lãi năm nay', co421], ['Lãi năm nay: tổng các tài khoản kết quả kinh doanh', lai], [`trong đó ${ids(nay)} (${tk}) làm lãi ${anh(dau, nay) < 0 ? 'giảm' : 'tăng'}`, anh(dau, nay)], ['Lợi nhuận sau thuế chưa phân phối trên báo cáo', co421 + lai]])
      + `<ul style="margin-top:10px"><li><b>Số dư Có 421 ${soVN(co421)}</b> = đầu kỳ ${soVN(D.bien_dong_von[dau].LNCPP[0])} (421 của Đại An tại 31/12/2025) − cổ tức Đại An chia trong năm ${soVN(-D.bien_dong_von[dau].LNCPP[2])}.</li><li><b>Năm ${dau}:</b> ${ids(nay)} đã vào 421 qua dòng lãi năm nay.</li><li><b>Năm sau:</b> tài khoản kết quả kinh doanh bắt đầu lại từ 0, nên phần của năm ${dau} ghi thẳng vào 421 bằng bút toán ${ids(truoc)}. Chọn năm ${YEARS[1]} để xem.</li></ul>`);
  }
  const pre = year - 1, rows = entries().filter(e => idIn(e.id, [...truoc, ...nay])).map(e => [e.id, e.tieu_de, e.dong.filter(l => l.no).map(l => l.tk + (CT_BC[l.tk] || '')).join(', '), e.dong.filter(l => l.co).map(l => l.tk + (CT_BC[l.tk] || '')).join(', '), e.dong.reduce((s, l) => s + l.no, 0)]);
  const v421 = Math.abs(truoc.reduce((s, id) => s + entryAmt(year, id, '421'), 0));
  return box('Vế 421 nằm ở đâu?', `<p>Sang năm ${year}, tài khoản kết quả kinh doanh bắt đầu lại từ 0. Vì vậy phải tách hai phần:</p><ul><li><b>Phần của năm ${pre}:</b> nay là lợi nhuận các năm trước, đã nằm trong 421 đầu kỳ. Bút toán ${ids(truoc)} dùng thẳng 421 thay cho ${tk}.</li><li><b>Phần của năm nay:</b> bút toán ${ids(nay)} vẫn ghi ${tk}.</li></ul>`
    + table(['Bút toán', 'Nội dung', 'Nợ', 'Có', 'Số'], rows)
    + `<ul style="margin-top:10px"><li><b>Đối chiếu:</b> vế 421 của ${ids(truoc)} là ${fmt(v421)}, bằng số ${ids(nay)} ghi vào ${tk} năm ${pre} (${fmt(Math.abs(anh(pre, nay)))}).</li>${them ? `<li>${them}</li>` : ''}</ul>`);
};
// v92: phan vi du rieng nam trong bai co anh huong final, gan nhan de khong nham voi so final
const TAG_RIENG = '<span class="tag-rieng">Ví dụ riêng, không vào BS, PL final</span>';
const boxVD = (h, inner) => box(h + ' ' + TAG_RIENG, inner);
// v132 (Ngo Ba Hung 2026-12-22): moi so dua vao phep tinh phai noi lay o dau
const laySo = ds => `<p style="margin-top:10px"><b>Số lấy ở đâu:</b></p><ul>${ds.map(x => `<li>${x}</li>`).join('')}</ul>`;
// v120 (Ngo Ba Hung 2026-12-14): hai vi du rieng nam trong the co san (khong them .card, ghi chu luu theo vi tri the)
const muaBanLienKet = () => `<h4>Mua bán với công ty liên kết ${TAG_RIENG}</h4>
  <p><b>Tình huống:</b> Đại An nắm 20% công ty liên kết K. Trong năm có một lô hàng giá vốn 600, giá bán 1.000. Cuối năm bên mua còn giữ 30% lô hàng. Thuế suất 20%.</p>
  <p>Công ty liên kết không được cộng ngang, nên không loại toàn bộ doanh thu như với công ty con. Chỉ loại phần lãi chưa thực hiện ứng với tỷ lệ của Đại An (TT202 Điều 67).</p>
  ${buocTinh([['Tính lãi của cả lô', '', '1.000 − 600 = 400'], ['Lấy phần hàng chưa bán ra ngoài', 'Hàng đã bán cho bên thứ ba thì lãi đã thực hiện.', '400 × 30% = 120'], ['Lấy phần của Đại An', '80% còn lại thuộc các chủ sở hữu khác của K, coi như đã bán ra ngoài.', '120 × 20% = <b>24</b>']])}
  <p>Số phải loại ở hai chiều đều là 24, nhưng ghi vào chỗ khác nhau, vì lãi nằm trên sổ của bên bán:</p>
  ${table(['', 'Bán xuôi', 'Bán ngược'], [['Ai bán cho ai', 'Đại An bán cho K', 'K bán cho Đại An'], ['Lãi nằm trên sổ của', 'Đại An', 'K'], ['Ghi giảm ở đâu', 'Doanh thu, giá vốn của Đại An', 'Phần lãi trong công ty liên kết'], ['Đối ứng', 'Doanh thu chưa thực hiện', 'Khoản đầu tư vào K'], ['Nếu bán lỗ', 'Không điều chỉnh, lỗ đã ghi hết trong kỳ', 'Chỉ ghi phần lỗ theo tỷ lệ của Đại An']])}
  ${bt('Bán xuôi: hoãn lãi bán cho liên kết', 'Doanh thu hoãn: 1.000 × 30% × 20% = 60. Giá vốn hoãn: 600 × 30% × 20% = 36. Trên BCTC hợp nhất, số 24 trình bày ở chỉ tiêu Doanh thu chưa thực hiện (TT43/2026).', [['Nợ 511 – Doanh thu', 60, 0], ['Có 632 – Giá vốn', 0, 36], ['Có 3387 – Doanh thu chờ phân bổ', 0, 24]])}
  ${bt('Bán xuôi: thuế hoãn lại', '24 × 20% = 4,8.', [['Nợ 243 – Tài sản thuế hoãn lại', 4.8, 0], ['Có 821 – Chi phí thuế', 0, 4.8]])}
  ${bt('Bán ngược: giảm khoản đầu tư', 'Đại An vẫn ghi phần lãi của K như bình thường, rồi ghi thêm bút toán này. Ví dụ 22c Phụ lục 3 TT202 không ghi thuế hoãn lại ở chiều này.', [['Nợ LK – Phần lãi trong công ty liên kết (PL, mã số 27)', 24, 0], ['Có 222 – Đầu tư vào liên kết', 0, 24]])}
  <h4>Năm sau, khi 30% hàng còn lại đã bán ra ngoài</h4>
  <p>Lãi 24 nay đã thực hiện, nên đưa vào kết quả năm sau và ghi giảm 421 đầu kỳ:</p>
  ${GO('Đại An. Sổ K không bị sửa.')}${table(['Chiều', 'Nợ', 'Có'], [['Bán xuôi: lãi', '421: 24 và 632: 36', '511: 60'], ['Bán xuôi: thuế', '821: 4,8', '421: 4,8'], ['Bán ngược', '421: 24', 'LK – Phần lãi trong công ty liên kết (PL, mã số 27): 24']])}
  <p style="margin-top:10px"><b>Căn cứ:</b> TT202 Điều 67; Phụ lục 3, ví dụ 22b (bán xuôi) và 22c (bán ngược).</p>`;
const conBanTscd = () => `<h4>Công ty con bán TSCĐ cho công ty mẹ</h4>
  <p><b>Tình huống:</b> đầu năm, Cát Tường bán cho Đại An một thiết bị quản lý giá 800. Nguyên giá 1.000, đã hao mòn 400. Đại An khấu hao tiếp 5 năm (TT202 Điều 27).</p>
  ${buocTinh([['Tính lãi nội bộ', 'Giá trị còn lại trên sổ Cát Tường: 1.000 − 400 = 600.', '800 − 600 = <b>200</b>'], ['Tính khấu hao thừa mỗi năm', 'Đại An khấu hao trên 800, tập đoàn chỉ cần khấu hao trên 600.', '200 / 5 = <b>40</b>'], ['Lãi chưa thực hiện cuối năm 1', 'Mỗi năm khấu hao thì 40 thành lãi đã thực hiện.', '200 − 40 = <b>160</b>'], ['Tính thuế hoãn lại', 'Giá trị ghi sổ hợp nhất nhỏ hơn cơ sở tính thuế 160.', '160 × 20% = <b>32</b>']])}
  ${bt('Loại thu nhập, chi phí bán TSCĐ', 'Giá bán 800 nhỏ hơn nguyên giá 1.000 nên đưa nguyên giá và hao mòn về như chưa bán. Trên sổ, 711 và 811 ghi đủ 800 và 600; lên báo cáo kết quả kinh doanh chỉ còn chênh lệch 200 ở Thu nhập khác (TT99 Phụ lục IV, mã số 31). Các năm sau, lãi 200 ghi Nợ 421 thay cho 711 và 811.', [['Nợ 211 – Nguyên giá TSCĐ', 200, 0], ['Nợ 711 – Thu nhập khác', 800, 0], ['Có 811 – Chi phí khác', 0, 600], ['Có 214 – Hao mòn lũy kế', 0, 400]])}
  ${bt('Giảm khấu hao thiết bị mua nội bộ', '200 / 5 = 40.', [['Nợ 214 – Hao mòn lũy kế', 40, 0], ['Có 642 – Chi phí quản lý', 0, 40]])}
  ${bt('Thuế hoãn lại của lãi bán TSCĐ', '(200 − 40) × 20% = 32.', [['Nợ 243 – Tài sản thuế hoãn lại', 32, 0], ['Có 821 – Chi phí thuế', 0, 32]])}
  <h4>Bút toán đổi theo giá bán</h4><p>Vẫn thiết bị trên: nguyên giá 1.000, hao mòn 400, còn lại 600. Bảng ghi số chênh lệch như trên báo cáo, không ghi đủ 711 và 811 như sổ.</p>
  ${GO('711, 811 của bên bán; 211, 214 và chi phí khấu hao của bên mua. Thuế hoãn lại chỉ có trên hợp nhất.')}${table(['Giá bán', 'Lãi, lỗ', 'Bút toán loại', 'Khấu hao mỗi năm', 'Thuế hoãn lại'], [['800: có lãi, thấp hơn nguyên giá', 'Lãi 200', 'Nợ 211: 200, Nợ 711: 200 / Có 214: 400', 'Giảm: Nợ 214 / Có chi phí', 'Nợ 243 / Có 821'], ['1.150: có lãi, cao hơn nguyên giá', 'Lãi 550', 'Nợ 711: 550 / Có 211: 150, Có 214: 400', 'Giảm: Nợ 214 / Có chi phí', 'Nợ 243 / Có 821'], ['500: bán lỗ', 'Lỗ 100', 'Nợ 211: 500 / Có 214: 400, Có 811: 100', 'Tăng: Nợ chi phí / Có 214', 'Nợ 821 / Có 347']])}
  <ul><li><b>Bán lỗ:</b> chỉ loại khi khoản lỗ thu hồi được. Không thu hồi được thì giữ khoản lỗ (TT202 Điều 10 khoản 11 điểm e).</li><li><b>Chi phí khấu hao ghi vào đâu:</b> theo nơi dùng tài sản. Quản lý ghi 642, bán hàng ghi 641, sản xuất ghi 632; nếu ảnh hưởng trọng yếu tới hàng tồn kho thì chia cho cả 632 và hàng tồn kho.</li><li><b>Các năm sau:</b> 421 thay cho 711 và 811; khấu hao và thuế của các năm trước cũng qua 421.</li><li><b>Khi đã khấu hao hết mà còn dùng:</b> lãi nội bộ đã thực hiện hết, không còn thuế hoãn lại. Vẫn phải đưa nguyên giá và hao mòn về như chưa bán. Giá bán 800: Nợ 211 / Có 214 số 200. Giá bán 1.150: Nợ 214 / Có 211 số 150.</li></ul><p>Căn cứ: TT202 Điều 27 khoản 2 điểm a đến e, điểm h; Phụ lục 3, ví dụ 9.</p>
  <h4>Ảnh hưởng đến NCI (TT202 Điều 27 khoản 2 điểm g)</h4>
  <ul><li><b>Công ty con là bên bán:</b> loại lãi chưa thực hiện làm đổi kết quả của công ty con, nên đổi phần của cổ đông không kiểm soát.</li><li><b>Công ty con là bên mua:</b> điều chỉnh khấu hao làm đổi kết quả của công ty con, nên cũng đổi phần của cổ đông không kiểm soát.</li><li><b>NCI giảm:</b> Nợ 429, Có LNST của cổ đông không kiểm soát.</li><li><b>NCI tăng:</b> Nợ LNST của cổ đông không kiểm soát, Có 429.</li></ul>
  ${bt('Phần của NCI trong lãi bán thiết bị', 'Cát Tường là bên bán, cổ đông ngoài giữ 30%. Lãi chưa thực hiện sau thuế cuối năm 1 là 160 − 32 = 128, phần của họ là 30% × 128 = 38,4.', [['Nợ 429 – NCI', 38.4, 0], ['Có NCI – LNST của cổ đông không kiểm soát (PL, mã số 62)', 0, 38.4]])}`;
// v131 (Ngo Ba Hung 2026-12-22): cong no voi ben ngoai tap doan: bu tru tai khoan nao, don vi nao, o buoc nao
const buTruBenNgoai = () => `<h4>Bù trừ với bên ngoài tập đoàn</h4>
  <p>Đây là trường hợp một công ty ngoài tập đoàn vừa mua hàng vừa bán hàng cho các đơn vị trong tập đoàn. Có ba câu phải trả lời:</p>
  ${table(['Câu hỏi', 'Trả lời'], [['Bù trừ tài khoản nào', 'Phải thu khách hàng 131 với phải trả người bán 331; phải thu khác 138 với phải trả khác 338. Hai số phải của cùng một công ty bên ngoài'], ['Đơn vị nào bù trừ', 'Chỉ trong một đơn vị: đơn vị đó vừa phải thu, vừa phải trả chính công ty bên ngoài đó'], ['Làm ở bước nào', 'Trên báo cáo riêng của đơn vị, trước khi cộng ngang'], ['Khi tổng hợp công nợ toàn tập đoàn', 'Không bù trừ thêm. Cộng các khoản phải thu với nhau, cộng các khoản phải trả với nhau']])}
  <p style="margin-top:10px"><b>Điều kiện để một đơn vị được bù trừ</b> (TT99 Điều 20 khoản 5), phải đủ cả ba:</p><ul><li>Cùng một đối tượng.</li><li>Vòng quay nhanh, đáo hạn ngắn.</li><li>Phát sinh từ các giao dịch cùng loại.</li></ul><p>Thiếu một điều kiện thì trình bày riêng phải thu và phải trả.</p>
  <h4>Ví dụ: công ty X ở ngoài tập đoàn</h4><p>X mua hàng của Đại An và Cát Tường, đồng thời bán hàng cho Đại An và Đông Hải. Các khoản của Đại An với X đủ ba điều kiện.</p>
  ${table(['Công nợ với X', 'Phải thu 131', 'Phải trả 331'], [['Đại An', 300, 500], ['Cát Tường', 200, 0], ['Đông Hải', 0, 120], ['Cộng trước bù trừ', 500, 620]], true)}
  ${buocTinh([['Đại An tự bù trừ', 'Lấy số nhỏ hơn giữa phải thu và phải trả X.', ['Bù trừ: 300', 'Phải trả X còn: 500 − 300 = 200']], ['Cát Tường và Đông Hải giữ nguyên', 'Mỗi đơn vị chỉ có một chiều với X.', ['Cát Tường phải thu X: 200', 'Đông Hải phải trả X: 120']], ['Cộng ngang', 'Cộng riêng từng chỉ tiêu.', ['Phải thu: 0 + 200 + 0 = <b>200</b>', 'Phải trả: 200 + 0 + 120 = <b>320</b>']], ['Dừng ở đây', 'Không lấy 200 phải thu của Cát Tường trừ vào 320 phải trả của Đại An và Đông Hải.']])}
  ${bt('Đại An tự bù trừ với công ty X', 'Bù trừ phần bằng nhau giữa phải trả và phải thu của cùng công ty X.', [['Nợ 331 – Phải trả người bán (công ty X)', 300, 0], ['Có 131 – Phải thu khách hàng (công ty X)', 0, 300]])}
  <h4>Vì sao không bù trừ giữa hai đơn vị</h4><ul><li>X nợ Cát Tường, còn chủ nợ của X lại là Đại An và Đông Hải. Đó là các khoản nợ của những pháp nhân khác nhau.</li><li>Bảng hợp nhất chỉ loại số dư <b>giữa các đơn vị trong tập đoàn</b> (TT202 Điều 32 khoản 1). X ở ngoài nên phải thu, phải trả X không thuộc diện loại.</li><li>Nếu bù trừ nhầm thì hợp nhất chỉ còn phải trả 320 − 200 = 120. Tài sản và nợ phải trả cùng thiếu 200.</li></ul>
  <h4>Các trường hợp dễ nhầm</h4>${table(['Trường hợp', 'Cách làm', 'Căn cứ'], [['Đông Hải nhận trước tiền hàng của X (131 dư Có)', 'Để ở nợ phải trả, chỉ tiêu Người mua trả tiền trước. Không trừ vào phải thu X của Cát Tường', 'TT99 Phụ lục II, tài khoản 131'], ['Đại An ứng trước tiền hàng cho X (331 dư Nợ)', 'Để ở tài sản, chỉ tiêu Trả trước cho người bán. Không trừ vào phải trả X của Đông Hải', 'TT99 Phụ lục II, tài khoản 331'], ['Phải thu tiền bán hàng và khoản đi vay của cùng X', 'Không bù trừ, vì khác loại giao dịch', 'TT99 Điều 20 khoản 5'], ['Phải thu Cát Tường và phải trả Cát Tường trên sổ Đại An', 'Đây là công nợ nội bộ: đối chiếu từng cặp rồi loại trên bảng hợp nhất', 'TT202 Điều 32 khoản 1, 2']])}`;
// v121 (Ngo Ba Hung 2026-12-14): cac khoan phai tru truoc khi tinh phan lai, TT202 Dieu 66 khoan 1 diem a
const lienKetTruLai = () => `<h4>Các khoản phải trừ trước khi tính phần lãi ${TAG_RIENG}</h4>
  <p><b>Tình huống:</b> Đại An nắm 20% cổ phiếu phổ thông của công ty liên kết Phú Thịnh. Lãi sau thuế năm nay 1.000. Trong đó có cổ tức ưu đãi 100 của cổ đông khác (cổ phiếu ưu đãi là vốn chủ) và dự kiến trích quỹ khen thưởng, phúc lợi 150.</p>
  ${buocTinh([['Trừ cổ tức ưu đãi của cổ đông khác', 'Phần này không thuộc cổ đông phổ thông.', '1.000 − 100 = 900'], ['Trừ quỹ khen thưởng, phúc lợi dự kiến trích', 'Phần này dành cho người lao động.', '900 − 150 = 750'], ['Nhân tỷ lệ của Đại An', '', '750 × 20% = <b>150</b>'], ['So với cách sai', 'Nhân thẳng trên 1.000 thì ghi thừa 50.', '1.000 × 20% = 200']])}
  ${bt('Ghi phần lãi sau khi đã trừ', '', [['Nợ 222 – Đầu tư vào liên kết', 150, 0], ['Có LK – Phần lãi trong công ty liên kết (PL, mã số 27)', 0, 150]])}
  <p style="margin-top:10px">Khoản thứ ba phải trừ là lãi từ việc liên kết bán tài sản hoặc góp vốn cho tập đoàn, xem phần Bán ngược bên dưới. Bộ số mẫu giả định không có các khoản này nên tính thẳng trên lãi sau thuế.</p>
  <p><b>Căn cứ:</b> TT202 Điều 66 khoản 1 điểm a, g.</p>`;
// v121: co cau von doi ngay tai ngay mua, TT202 Dieu 14 khoan 6
const vonDoiNgayMua = () => `<h4>Kiến An phát hành cổ phiếu thưởng từ thặng dư đã có từ ngày mua</h4>
  <p><b>Tình huống:</b> Đại An mua 60% Kiến An với giá 3.100. Vài tháng sau, Kiến An phát hành cổ phiếu thưởng: chuyển 300 thặng dư có sẵn từ ngày mua thành vốn góp. Kiến An không thu tiền, tổng vốn chủ và tỷ lệ của Đại An không đổi.</p>
  <p><b>Bút toán trên sổ Kiến An:</b> Nợ 4112 / Có 4111: 300. Đại An chỉ theo dõi số cổ phiếu tăng thêm, không ghi sổ.</p>
  <p><b>Khi hợp nhất:</b> tính lại phần của Đại An trong từng chỉ tiêu vốn rồi mới loại trừ (TT202 Điều 14 khoản 6). Khoản này viết "thặng dư vốn cổ phần, các quỹ tại ngày mua", nên bài áp dụng cả khi thủ tục tăng vốn làm sau ngày mua.</p>
  ${table(['Vốn chủ ngày mua của Kiến An', 'Trước khi chuyển', 'Sau khi chuyển', '60% của số sau'], [['Vốn góp', 4000, 4300, 2580], ['Thặng dư', 500, 200, 120], ['Cộng', 4500, 4500, 2700]], true)}
  ${buocTinh([['Tính lại phần vốn góp', '', '60% × (4.000 + 300) = <b>2.580</b>'], ['Tính lại phần thặng dư', '', '60% × (500 − 300) = <b>120</b>'], ['Tính LTTM', 'Tài sản thuần vẫn là 4.500 nên LTTM không đổi.', '3.100 − 2.580 − 120 = <b>400</b>']])}
  ${bt('Loại trừ theo cơ cấu vốn mới', 'Chỉ gồm phần của Đại An ở lần mua 1. Phần 40% của cổ đông ngoài tách sang NCI như bình thường.', [['Nợ 4111 – Vốn góp', 2580, 0], ['Nợ 4112 – Thặng dư vốn', 120, 0], ['Nợ 279 – LTTM', 400, 0], ['Có 221 – Đầu tư công ty con', 0, 3100]])}
  <h4>Nếu vẫn loại trừ theo cơ cấu cũ</h4>
  <p>Tổng vẫn đúng nhưng từng chỉ tiêu sai:</p>
  ${table(['Phần 60% của Đại An', 'Trên sổ Kiến An', 'Loại theo số cũ', 'Còn lại'], [['Vốn góp', 2580, -2400, 180], ['Thặng dư', 120, -300, -180], ['Cộng', 2700, -2700, 0]], true)}
  <h4>Xem nguồn tăng vốn có từ khi nào</h4>
  ${table(['Nguồn tăng vốn góp', 'Cách làm'], [['Đã chuyển xong trước ngày mua', 'Vốn chủ ngày mua đã là số mới, loại trừ bình thường'], ['Thặng dư, quỹ có tại ngày mua; chuyển đúng ngày mua hoặc sau đó', 'Tính lại từng chỉ tiêu rồi loại trừ với đầu tư, không có Vốn khác (Điều 14 khoản 6)'], ['Thặng dư, quỹ hoặc lợi nhuận phát sinh sau ngày mua', 'Phần tăng của mẹ chuyển sang Vốn khác 4118, như ví dụ cổ tức cổ phiếu ở trên (Điều 14 khoản 4)']])}`;
// v121: dong tien trung gian, TT202 Dieu 58 (TT43/2026 sua)
const tienTrungGian = () => `<h4>Khi ngân hàng không công bố tỷ giá của loại tiền đó</h4>
  <p><b>Tình huống:</b> công ty con lập báo cáo bằng đồng X. Ngân hàng thường xuyên giao dịch không công bố tỷ giá X sang VND. Đại An chọn USD làm đồng tiền trung gian. Cuối kỳ 1 USD = 2.000 X và 1 USD = 25.000 VND. Tài sản thuần của công ty con là 8.000 triệu X.</p>
  ${buocTinh([['Đổi X sang USD', '', '8.000 / 2.000 = 4 triệu USD'], ['Đổi USD sang VND', '', '4 × 25.000 = <b>100.000</b> triệu VND'], ['Kiểm tra bằng tỷ giá chéo', '1 X = 25.000 / 2.000 = 12,5 VND.', '8.000 × 12,5 = 100.000 triệu VND']])}
  <ul><li><b>Áp dụng nhất quán:</b> đã chọn đồng trung gian nào thì dùng nhất quán đồng đó.</li><li><b>Thuyết minh:</b> nêu căn cứ chọn đồng trung gian, cách quy đổi và các loại tỷ giá đã dùng.</li></ul>
  <p><b>Căn cứ:</b> TT202 Điều 58, TT43/2026 sửa.</p>`;
// v121: chenh lech ty gia cua khoan vay noi bo voi co so o nuoc ngoai, VAS 10 doan 14, 15, 28
const tyGiaNoiBo = () => `<h4>Công nợ nội bộ bằng ngoại tệ</h4>
  <p>Số dư phải thu, phải trả nội bộ luôn loại hết. Phần chênh lệch tỷ giá do đánh giá lại thì phải xem hai bên dùng đồng tiền kế toán nào:</p>
  ${GO('515, 635 của hai bên trong giao dịch.')}${table(['Trường hợp', 'Chênh lệch tỷ giá', 'Trên hợp nhất'], [['Hai bên cùng ghi sổ bằng VND', 'Một bên lãi, bên kia lỗ cùng số', 'Loại hết: Nợ 515, Có 635 (TT202 Điều 32 khoản 3)'], ['Một bên là cơ sở ở nước ngoài, ghi sổ bằng ngoại tệ đó', 'Chỉ một bên có lãi hoặc lỗ, không có khoản đối ứng để loại', 'Giữ lại, ghi vào KQKD (VAS 10 đoạn 28)'], ['Như trên, nhưng khoản cho vay chưa định ngày trả và có thể không thu trong tương lai gần', 'Về bản chất là thêm vốn đầu tư vào cơ sở đó', 'Giữ lại, đưa vào vốn chủ đến khi thanh lý khoản đầu tư (VAS 10 đoạn 14, 15, 28)']])}
  <h4>Ví dụ: Đại An cho Hoàng Mai vay 100 nghìn USD</h4>
  <p>Tỷ giá ngày cho vay 24, cuối kỳ 25 (nghìn VND/USD).</p>
  ${buocTinh([['Đại An đánh giá lại khoản cho vay', 'Đại An ghi sổ bằng VND nên có lãi tỷ giá.', '100 × 25 − 100 × 24 = 2.500 − 2.400 = <b>100</b>'], ['Hoàng Mai không có chênh lệch', 'Hoàng Mai ghi sổ bằng USD, vẫn nợ đúng 100 nghìn USD. Khi quy đổi báo cáo:', '100 × 25 = 2.500'], ['Loại số dư', 'Hai bên đã bằng nhau.', '2.500 − 2.500 = 0'], ['Xét lãi tỷ giá 100', 'Hoàng Mai không có lỗ tương ứng để loại, nên lãi này ở lại KQKD hợp nhất.', '<b>100</b>']])}
  ${bt('Loại số dư cho vay nội bộ bằng ngoại tệ', 'Chỉ loại số dư theo tỷ giá cuối kỳ, không động đến lãi tỷ giá 100.', [['Nợ 341 – Vay', 2500, 0], ['Có 1283 – Cho vay', 0, 2500]])}
  ${bt('Nếu khoản vay là phần đầu tư thuần', 'Ghi thêm khi khoản vay chưa định ngày trả và trên sổ riêng lãi tỷ giá đã vào 515. Phải thu, phải trả thương mại không thuộc trường hợp này (VAS 10 đoạn 15).', [['Nợ 515 – Doanh thu tài chính', 100, 0], ['Có 413 – Chênh lệch tỷ giá', 0, 100]])}`;
// v121 (Ngo Ba Hung 2026-12-14): ban bot van kiem soat, TT202 Dieu 50 khoan 2, Dieu 51; nam trong the co san
const banBotVanKiemSoat = () => `<h4>Ví dụ: bán bớt, vẫn kiểm soát</h4>
  <p><b>Tình huống:</b> Đại An giữ 80% Bạch Dương, bán 20% cho cổ đông bên ngoài, thu 400. Đại An còn 60% nên vẫn kiểm soát và vẫn hợp nhất toàn bộ.</p>
  ${table(['Bạch Dương', 'Số liệu'], [['Giá gốc khoản đầu tư 80%', 900], ['Tài sản thuần ngày mua', '1.000'], ['LTTM ban đầu: 900 − 80% × 1.000', 100], ['LTTM chưa phân bổ tại ngày bán', 60], ['Tài sản thuần tại ngày bán', '1.500'], ['Đại An bán', '20%, giá 400']])}
  ${buocTinh([['Lãi trên BCTC riêng', 'Giá gốc phần bán: 900 × 20 / 80 = 225.', '400 − 225 = <b>175</b>'], ['Tài sản thuần chuyển cho cổ đông ngoài', 'Lấy tài sản thuần tại ngày bán nhân tỷ lệ bán.', '20% × 1.500 = <b>300</b>'], ['LTTM ghi giảm', 'Bán 20% trong 80% đang giữ, tức một phần tư.', '60 × 20 / 80 = <b>15</b>'], ['Kết quả trên hợp nhất', 'Số thu trừ tài sản thuần chuyển đi, trừ LTTM ghi giảm. Ghi vào 421, không qua KQKD.', '400 − 300 − 15 = <b>85</b>']])}
  ${bt('Loại lãi bán trên BCTC riêng', 'Trả khoản đầu tư về giá gốc trước khi bán. Số 400 cổ đông ngoài đã trả tạm ghi vào 429 (TT202 Điều 51 khoản 1).', [['Nợ 515 – Lãi bán', 175, 0], ['Nợ 221 – Đầu tư công ty con', 225, 0], ['Có 429 – NCI', 0, 400]])}
  ${bt('Ghi kết quả bán trên hợp nhất', 'Cổ đông ngoài trả 400 nhưng chỉ nhận thêm 300 tài sản thuần, nên giảm 429 số 100 (TT202 Điều 51 khoản 2).', [['Nợ 429 – NCI', 100, 0], ['Có 421 – LNCPP', 0, 85], ['Có 279 – LTTM', 0, 15]])}
  <h4>Đối chiếu NCI</h4>
  ${table(['NCI tại Bạch Dương', 'Cách tính', 'Số tiền'], [['Trước khi bán', '20% × 1.500', 300], ['Hai bút toán trên', '400 − 100', 300], ['Sau khi bán', '40% × 1.500', 600]], true)}
  <h4>Nếu chỉ bán được 290</h4>
  <p>Sổ riêng vẫn lãi 290 − 225 = 65, nhưng hợp nhất lỗ 290 − 300 − 15 = −25. Bút toán đầu ghi Nợ 515: 65, Nợ 221: 225, Có 429: 290. Bút toán sau đổi thành:</p>
  ${bt('Ghi kết quả bán khi lỗ', 'Cổ đông ngoài trả 290 nhưng nhận 300 tài sản thuần, nên tăng thêm 429 số 10.', [['Nợ 421 – LNCPP', 25, 0], ['Có 279 – LTTM', 0, 15], ['Có 429 – NCI', 0, 10]])}
  <h4>Lưu ý</h4>
  <ul><li><b>Số liệu ngày bán:</b> lấy BCTC của công ty con tại ngày bán (TT202 Điều 50 khoản 1).</li><li><b>NCI trong năm bán:</b> lãi trước ngày bán nhân 20%, lãi từ ngày bán nhân 40% (TT202 Điều 50 khoản 2 điểm e).</li></ul>`;
// v139 (Ngo Ba Hung 2026-12-22): con cap 1 thanh con cap 2, theo cach lam cua Phu luc 3 TT202 vi du 20b
const viDuCap1XuongCap2 = () => `<h4>Ví dụ: Đại An bán Phước Long cho Cát Tường</h4>
  <p>Đại An giữ 100% Phước Long, bán hết cho Cát Tường (Đại An giữ 70%). Hợp nhất trực tiếp từng công ty. Để dễ theo dõi, coi LTTM chưa phân bổ.</p>
  ${table(['Nội dung', 'Số liệu'], [['Giá gốc Phước Long trên sổ Đại An', 500], ['Tài sản thuần Phước Long ngày mua', 400], ['LTTM ban đầu: 500 − 400', 100], ['Giá bán cho Cát Tường', 900], ['Tài sản thuần Phước Long ngày bán', 700], ['Tài sản thuần Cát Tường trên BCTC riêng', '1.000, trong đó 900 là khoản đầu tư vào Phước Long']])}
  ${buocTinh([['Lãi của Đại An phải loại', '', '900 − 500 = <b>400</b>'], ['Phần của NCI trong giá phí', '', '30% × 900 = 270'], ['Phần của NCI trong tài sản thuần được bán', '', '30% × 700 = 210'], ['Giảm NCI', 'Phần trong giá phí lớn hơn.', '270 − 210 = <b>60</b>']])}
  ${bt('Loại trừ đầu tư và lãi của Đại An', 'Vốn chủ lấy số ngày Đại An mua, LTTM giữ mức ban đầu. Các năm sau ghi Nợ 421 thay cho Nợ 515.', [['Nợ Vốn chủ của Phước Long tại ngày mua', 400, 0], ['Nợ 279 – LTTM', 100, 0], ['Nợ 515 – Doanh thu tài chính', 400, 0], ['Có 221 – Đầu tư vào công ty con', 0, 900]])}
  ${bt('Giảm NCI theo cơ cấu mới', 'NCI giảm thì phần của mẹ tăng cùng số.', [['Nợ 429 – NCI', 60, 0], ['Có 421 – LNCPP', 0, 60]])}
  <h4>Đối chiếu NCI</h4>
  ${table(['NCI tại Cát Tường', 'Cách tính', 'Số tiền'], [['Theo BCTC riêng Cát Tường', '30% × 1.000', 300], ['Bút toán trên', '270 − 210', -60], ['Sau bút toán', '30% × (1.000 − 900 + 700)', 240]], true)}
  <p>Nếu ghi theo lời văn Điều 56 thì NCI là 300 + 60 = 360, không khớp 240.</p>
  <p>Căn cứ: TT202 Điều 56; Phụ lục 3, ví dụ 20b.</p>`;
// v139 (Ngo Ba Hung 2026-12-22): ban het cong ty con, theo cach lam cua Phu luc 3 TT202 vi du 18d; nam trong the co san
const viDuBanHet = () => `<h4>Ví dụ: bán hết, bán vào cuối năm</h4>
  <p><b>Tình huống:</b> Đại An giữ 80% An Khê và bán hết ngày 31/12, thu 1.400. Bán đúng ngày lập báo cáo nên hợp nhất đủ cả năm, rồi mới đưa An Khê ra.</p>
  ${table(['An Khê', 'Số liệu'], [['Giá gốc khoản đầu tư 80%', 900], ['Tài sản thuần ngày mua', '1.000'], ['LTTM ban đầu: 900 − 80% × 1.000', 100], ['LTTM chưa phân bổ tại ngày bán', 60], ['Tài sản tại ngày bán', '2.000'], ['Nợ phải trả tại ngày bán', 500], ['Tài sản thuần tại ngày bán', '1.500']])}
  ${buocTinh([['Lãi trên BCTC riêng', 'Giá vốn là giá gốc.', '1.400 − 900 = <b>500</b>'], ['Tài sản thuần chuyển đi', '', '80% × 1.500 = <b>1.200</b>'], ['Lãi trên hợp nhất', 'Trừ tài sản thuần chuyển đi và toàn bộ LTTM còn lại.', '1.400 − 1.200 − 60 = <b>140</b>'], ['NCI phải xóa', '', '20% × 1.500 = <b>300</b>']])}
  ${bt('Đưa BCTC riêng về như chưa bán', 'TT202 Điều 53 khoản 2 điểm a.', [['Nợ 221 – Đầu tư công ty con', 900, 0], ['Nợ 515 – Lãi bán', 500, 0], ['Có 112 – Tiền gửi ngân hàng', 0, 1400]])}
  <p>Tiếp theo cộng ngang và làm các bút toán hợp nhất bình thường: loại khoản đầu tư, phân bổ LTTM, tách NCI. Xong bước này LTTM còn 60 và NCI là 300.</p>
  ${bt('Đưa công ty con đã bán ra khỏi hợp nhất', 'TT202 Điều 53 khoản 2 điểm d.', [['Nợ 112 – Tiền gửi ngân hàng', 1400, 0], ['Nợ 429 – NCI', 300, 0], ['Nợ Các khoản nợ phải trả của An Khê', 500, 0], ['Có Các tài sản của An Khê', 0, 2000], ['Có 279 – LTTM', 0, 60], ['Có 515 – Lãi bán', 0, 140]])}
  <p><b>Đối chiếu:</b> sổ riêng lãi nhiều hơn hợp nhất 500 − 140 = 360. Số này đúng bằng phần đã vào hợp nhất từ ngày mua: 80% × (1.500 − 1.000) = 400, trừ LTTM đã phân bổ 100 − 60 = 40.</p>
  <p>Căn cứ: TT202 Điều 53; Phụ lục 3, ví dụ 18d.</p>`;
// v121: quyen bieu quyet tiem nang (TT202 Dieu 8 khoan 2, Dieu 9 khoan 3), nam trong the co san
const bqTiemNang = () => `<h4>Quyền biểu quyết tiềm năng</h4>
  <p><b>Tình huống:</b> một công ty có 1.000 cổ phiếu, Đại An nắm 400. Đại An còn giữ trái phiếu chuyển đổi được thành 500 cổ phiếu phổ thông mới.</p>
  ${buocTinh([['Xem hiện tại có quyền chuyển đổi chưa', 'Chỉ tính khi quyền chọn mua hoặc công cụ chuyển đổi thực hiện được ngay bây giờ.'], ['Tính tỷ lệ biểu quyết nếu chuyển đổi', 'Cổ phiếu mới cộng vào cả tử số và mẫu số.', '(400 + 500) / (1.000 + 500) = 900 / 1.500 = <b>60%</b>'], ['Tính tỷ lệ lợi ích', 'Vẫn theo phần vốn đang nắm, không tính phần chưa chuyển đổi, trừ khi có thỏa thuận khác với cổ đông không kiểm soát.', '400 / 1.000 = <b>40%</b>, NCI 60%']])}
  ${table(['Điều khoản trái phiếu', 'Biểu quyết để xét kiểm soát', 'Lợi ích để chia lãi'], [['Chuyển đổi được ngay', '60%, là căn cứ xét quyền kiểm soát', '40%'], ['Chỉ được chuyển đổi sau 2 năm nữa, hoặc khi một sự kiện xảy ra', '40%, không tính trái phiếu', '40%']])}
  <p style="margin-top:10px"><b>Căn cứ:</b> TT202 Điều 8 khoản 2, Điều 9 khoản 3.</p>`;
// v52 2026-12-03 (Ngo Ba Hung): bai theo Phu luc 3 TT202; but toan don vi ty dong cho Vi du 3
// v52b 2026-12-03 (Ngo Ba Hung): bang anh huong BS, PL trong tung bai Phu luc 3, chi dung so cua vi du, khong vao so final
const btTy =(title, why, lines) => `<div class="entry"><h3>${title}</h3>${danDatBai(title)}${whyHtml(why)}${table(['Tài khoản, tỷ đồng', 'Nợ', 'Có'], lines)}</div>`;
const ADV = [
  { g: 'Nâng cao: đầu tư và vốn', t: 'Phạm vi và tỷ lệ', r: () => `<div class="card"><h2>Phạm vi hợp nhất và hai loại tỷ lệ</h2>
      <ul><li><strong>Tỷ lệ biểu quyết</strong> dùng để xét kiểm soát.</li><li><strong>Tỷ lệ lợi ích</strong> dùng để chia lợi nhuận và tính NCI.</li></ul><p>Hai tỷ lệ thường khác nhau (TT202 Điều 9).</p>
      <h4>Ví dụ Liên Minh: tính từng bước</h4><p>Đại An giữ 70% Cát Tường và 25% Liên Minh. Cát Tường giữ 30% Liên Minh.</p>
      ${buocTinh([
        ['Tính biểu quyết', 'Đại An kiểm soát Cát Tường nên quyết định cả 30% Cát Tường nắm. Cộng nguyên, không nhân 70%.', '25% + 30% = <b>55%</b>'],
        ['Kết luận kiểm soát', '55% lớn hơn 50%, Liên Minh là công ty con.'],
        ['Tính lợi ích', 'Đại An chỉ hưởng 70% phần lãi đi qua Cát Tường, nên nhân theo chuỗi.', ['Qua Cát Tường: 70% × 30% = 21%', 'Cộng phần trực tiếp: 25% + 21% = <b>46%</b>']],
        ['Tính NCI', 'Phần còn lại thuộc cổ đông ngoài.', '100% − 46% = <b>54%</b>'],
      ])}
      ${table(['Đại An tại Liên Minh', 'Công thức', 'Kết quả'], [['Biểu quyết', '25% + 30%', '55%'], ['Lợi ích', '25% + 70% × 30%', '46%']])}</div>
      ${box('Đơn vị trực thuộc không phải công ty con', table(['', 'Đơn vị trực thuộc', 'Công ty con'], [['Tư cách', 'Đơn vị phụ thuộc của doanh nghiệp', 'Pháp nhân riêng'], ['Cách gộp', 'Tổng hợp vào BCTC của chính doanh nghiệp', 'Hợp nhất vào BCTC hợp nhất'], ['Loại trừ', 'Số dư nội bộ, doanh thu, chi phí, lãi lỗ chưa thực hiện', 'Như trên, thêm đầu tư và NCI'], ['BCTC riêng', 'Không bắt buộc, trừ khi luật khác yêu cầu', 'Bắt buộc']]) + '<h4>Điều cần nhớ</h4><ul><li><b>Số đưa vào hợp nhất:</b> gói số của Đại An phải là số đã tổng hợp và loại trừ chi nhánh.</li><li><b>Hạn nộp:</b> BCTC năm nộp chậm nhất 90 ngày. Công ty mẹ tự quy định hạn công ty con gửi số để hợp nhất.</li><li><b>Kỹ thuật loại trừ:</b> khi tổng hợp tương tự kỹ thuật hợp nhất (TT99 Phụ lục IV).</li></ul><p>Căn cứ: TT99 Điều 7, 16, 20, 25.</p>')}
      ${quiz('a-br', 'Trụ sở chính chuyển hàng cho chi nhánh có ghi doanh thu nội bộ, biên lãi 20%. Chi nhánh còn 100 hàng cuối kỳ. Lãi chưa thực hiện phải loại khi tổng hợp là bao nhiêu?', 20, `
Bước 1. Xác định cách gộp: chi nhánh là đơn vị phụ thuộc, không phải công ty con, nên tổng hợp vào BCTC của chính doanh nghiệp trước khi hợp nhất.
Bước 2. Tìm phần lãi trong hàng chi nhánh còn giữ: 100 × 20% = 20.
Bước 3. Lãi này chưa bán ra ngoài nên phải loại 20 khi tổng hợp.
Căn cứ: TT99 Phụ lục IV (kỹ thuật loại trừ khi tổng hợp tương tự kỹ thuật hợp nhất).`)}
      ${box('Tỷ lệ biểu quyết là bước đầu; kết luận theo quyền kiểm soát (TT202 Điều 8, Điều 9 khoản 1, Điều 10 khoản 1, 2)', table(['Tình huống', 'Biểu quyết', 'Kết luận'], [
        ['Có quyền bổ nhiệm đa số thành viên HĐQT và quyết định chính sách hoạt động', '45%', 'Công ty con'],
        ['Có đề án thoái vốn, chứng minh được tập đoàn không điều hành chính sách', '58%', 'Đầu tư khác'], ['Mua để bán lại trong 12 tháng, xác định ngay tại ngày mua', '70%', 'Không hợp nhất, đầu tư ngắn hạn'], ['Đã phân loại là con, nay dự kiến thoái vốn trong 12 tháng (TT202 Điều 10 khoản 1 điểm a)', '70%', 'Vẫn hợp nhất'],
        ['Đơn vị đã có quyết định mở thủ tục phá sản, hoạt động do tòa án, quản tài viên điều hành (TT99 Phụ lục II, tài khoản 221 mục 1)', '80%', 'Có thể không còn kiểm soát: đánh giá thực tế. Mất kiểm soát thì dừng hợp nhất từ ngày đó'],
        ['Hoạt động bị hạn chế trên 12 tháng, ảnh hưởng đáng kể đến khả năng chuyển vốn cho công ty mẹ (TT202 Điều 10 khoản 1 điểm b)', '80%', 'Không hợp nhất'],
        ['Góp vốn theo hợp đồng liên doanh, đơn vị thuyết minh là liên kết', '29%', 'Liên doanh']]) + bqTiemNang() + '<h4>Điều cần nhớ</h4><ul><li><b>Phải có hồ sơ:</b> mỗi kết luận khác với con số phải có điều lệ, biên bản, phỏng vấn.</li><li><b>Tài liệu mâu thuẫn:</b> khi các tài liệu nói khác nhau về số thành viên HĐQT thì làm rõ trước khi kết luận.</li><li><b>Khác ngành:</b> công ty con kinh doanh khác ngành vẫn phải hợp nhất (TT202 Điều 10 khoản 2 điểm a).</li></ul>')}
      ${box('Ai phải lập, nộp khi nào', table(['Việc', 'TT202'], [['Công ty mẹ niêm yết, đại chúng quy mô lớn, thuộc sở hữu Nhà nước', 'Lập năm và bán niên dạng đầy đủ, quý dạng tóm lược trở lên'], ['Công ty mẹ khác', 'Lập năm; khuyến khích lập giữa niên độ'], ['Miễn lập', 'Phải thỏa tất cả điều kiện TT202 Điều 5, trong đó có công ty sở hữu nó đã lập hợp nhất công bố ra công chúng'], ['Hạn BCTC hợp nhất năm', 'Nộp chậm nhất 90 ngày; công khai theo Luật Kế toán hoặc pháp luật chuyên ngành như chứng khoán, tín dụng, bảo hiểm (TT202 Điều 6 khoản 1, TT43/2026 sửa)'], ['Hạn giữa niên độ', 'Theo pháp luật liên quan, ví dụ chứng khoán; không còn mức chung 45 ngày (TT202 Điều 6 khoản 2, TT43/2026 sửa)'], ['Kỳ của công ty con khác kỳ của mẹ', 'Lập thêm báo cáo cùng kỳ (TT202 Điều 10 khoản 5). Cách làm ở bài Chuẩn hóa số liệu']]) + '<h4>Điều kiện miễn lập: hai nguồn khác nhau</h4><ul><li><b>VAS 25 đoạn 05 và 07:</b> chỉ yêu cầu bị sở hữu trên 90% và được cổ đông thiểu số chấp thuận.</li><li><b>TT202 Điều 5:</b> đặt thêm nhiều điều kiện. Bài dùng danh sách này.</li></ul>')}
      ${box('Cổ phiếu quỹ và vốn chưa góp đủ', '<h4>Vốn chưa góp đủ</h4><p>Tỷ lệ theo giấy đăng ký kinh doanh có thể khác tỷ lệ tính trên vốn thực góp. Khi đó quyền biểu quyết xác định theo điều lệ hoặc thỏa thuận giữa các bên (TT202 Điều 8 khoản 1 điểm a).</p><h4>Cổ phiếu quỹ</h4>' + buocTinh([['Bỏ cổ phiếu quỹ khỏi mẫu số', 'Cổ phiếu quỹ không có quyền biểu quyết.', '1.000 − 100 = 900'], ['Chia số Đại An nắm cho số đang lưu hành', '', '450 / 900 = <b>50%</b>'], ['Lỗi hay gặp', 'Chia cho cả 1.000 cổ phiếu.', '450 / 1.000 = 45%, sai']]) + table(['Công ty có 1.000 cổ phiếu', 'Số lượng'], [['Cổ phiếu quỹ', 100], ['Cổ phiếu đang lưu hành', 900], ['Đại An nắm giữ', 450], ['Tỷ lệ của Đại An: 450 / 900 (không phải 450 / 1.000 = 45%)', '50%']]))}
      ${box('Bút toán phân loại lại', bt('Đơn vị khác trong tập đoàn cũng góp vốn vào Liên Minh', 'Cát Tường đang ghi 228 số 90. Đại An có 70% Cát Tường nên 70% × 90 = 63 là giá phí gián tiếp của Đại An, ghi vào 221. Còn 30% × 90 = 27 là của cổ đông ngoài Cát Tường, ghi giảm NCI (TT202 Điều 42 khoản 2, Điều 45 khoản 3).', [['Nợ 221 – Đầu tư công ty con', 63, 0], ['Nợ 429 – Lợi ích cổ đông không kiểm soát', 27, 0], ['Có 228 – Đầu tư khác', 0, 90]]))}
      ${quiz('a-vote', 'Theo bảng cổ phiếu quỹ trên, tỷ lệ biểu quyết của Đại An là bao nhiêu phần trăm?', 50, `
Bước 1. Bỏ cổ phiếu quỹ ra khỏi mẫu số, vì cổ phiếu quỹ không có quyền biểu quyết: 1.000 − 100 = 900.
Bước 2. Tính tỷ lệ: 450 / 900 = 50%.
Nếu chia cho 1.000 sẽ ra 45%, sai vì tính cả cổ phiếu không biểu quyết.
Căn cứ: TT202 Điều 17 khoản 1.`)}` },
  { t: 'Tính tỷ lệ và phân loại lại', r: () => {
      const rows = PLL.map(x => { const g = PLL.filter(y => y.dt === x.dt); return { ...x, bq: g.reduce((a, y) => a + y.tl, 0), lich: g.reduce((a, y) => a + PLL_LOI_ICH[y.dv] * y.tl, 0), sau: pllSau(x, g) }; });
      const pc = pcVN; // v62
      const moi = rows.filter(x => x.ghi !== x.sau);
      return `<div class="card"><h2>Tính tỷ lệ và phân loại lại danh mục đầu tư</h2>
      <p>Mỗi đơn vị chỉ thấy phần mình nắm, nên cuối kỳ phải nhìn lại trên toàn tập đoàn:</p><ol class="ds-buoc"><li>Gom toàn bộ danh mục về một bảng, mỗi dòng là một đơn vị đầu tư vào một công ty.</li><li>Tính hai tỷ lệ: biểu quyết và lợi ích.</li><li>Kết luận phân loại trên tập đoàn.</li><li>Ghi bút toán cho dòng nào khác với sổ của đơn vị.</li></ol>
      ${table(['Lợi ích của Đại An tại đơn vị đầu tư', 'Cách tính', 'Kết quả'], [['Đại An', 'Công ty mẹ', '100%'], ['Bảo Tín', 'Đại An giữ 100%', '100%'], ['Cát Tường', 'Đại An giữ 70%', '70%'], ['Đông Hải', '100% × 60%', '60%']])}</div>
      ${box('Bước 1: Tính hai tỷ lệ', `<ul><li><strong>Tổng biểu quyết:</strong> cộng phần của các đơn vị mà tập đoàn đang kiểm soát.</li><li><strong>Lợi ích:</strong> với từng đơn vị, lấy lợi ích của Đại An tại đơn vị đó nhân tỷ lệ vốn đơn vị đó nắm, rồi cộng lại.</li></ul><h4>Ví dụ Thiên Nga</h4>${buocTinh([
        ['Xem ai đang nắm', '', 'Đại An 30%, Cát Tường 25%'],
        ['Tính tổng biểu quyết', 'Cộng nguyên hai phần.', '30% + 25% = <b>55%</b>'],
        ['Tính lợi ích', 'Phần của Đại An nhân 100%, phần của Cát Tường nhân 70%.', '100% × 30% + 70% × 25% = 30% + 17,5% = <b>47,5%</b>'],
      ])}<p>Nếu đơn vị đầu tư cũng do nhiều bên nắm thì phải tính đủ cả chuỗi, không chỉ lấy dòng đầu tiên tìm thấy (TT202 Điều 9, Điều 42 khoản 1).</p>` + table(['Công ty', 'Đơn vị đầu tư', 'Giá trị trên sổ đơn vị', 'Tỷ lệ', 'Tổng biểu quyết', 'Lợi ích của Đại An'], rows.map(x => [x.dt, x.dv, x.gt, pc(x.tl), pc(x.bq), pc(x.lich)])) + '<p style="margin-top:10px">Tỷ lệ và giá trị trên sổ đơn vị là số cho sẵn của ví dụ. Bước 3 dùng cột giá trị này để ghi bút toán.</p>')}
      ${box('Bước 2: Phân loại trên tập đoàn', table(['Thứ tự xét', 'Kết luận'], [['Có hồ sơ chứng minh khác con số: điều lệ, quyền bổ nhiệm HĐQT, hợp đồng liên doanh', 'Theo hồ sơ, ghi rõ căn cứ'], ['Tổng biểu quyết trên 50%', 'Công ty con'], ['Tổng biểu quyết từ 20% đến 50%', 'Liên kết'], ['Tổng biểu quyết dưới 20%', 'Đầu tư khác']]) + `<h4>Điều cần nhớ</h4><ul><li><b>Xét bằng biểu quyết, không xét bằng lợi ích.</b> Phượng Hoàng có lợi ích của Đại An chỉ 33% nhưng biểu quyết 55%, nên vẫn là công ty con.</li><li><b>Một công ty chỉ có một kết luận.</b> Mọi đơn vị cùng nắm một công ty phải theo cùng kết luận đó (TT202 Điều 9).</li><li><b>Số đơn vị đã ghi không tự đúng.</b> Đơn vị ghi công ty con mà biểu quyết không quá 50% thì phải có hồ sơ.</li></ul>` + table(['Công ty', 'Đơn vị', 'Tại đơn vị', 'Trên tập đoàn', 'Căn cứ'], rows.map(x => [x.dt, x.dv, x.ghi, x.sau, x.hs || pc(x.bq) + ' biểu quyết'])))}
      ${box('Bước 3: Ghi bút toán phân loại lại', table(['Từ', 'Sang', 'Nợ', 'Có'], [['Liên kết', 'Công ty con: phần của Đại An = giá gốc × lợi ích của Đại An tại đơn vị nắm', '221', '222'], ['Liên kết', 'Công ty con: phần còn lại, thuộc cổ đông ngoài của đơn vị nắm', '429', '222'], ['Đầu tư khác', 'Công ty con: phần của Đại An, tính như trên', '221', '228'], ['Đầu tư khác', 'Công ty con: phần còn lại, tính như trên', '429', '228'], ['Đầu tư khác', 'Liên kết', '222', '228'], ['Liên kết', 'Đầu tư khác', '228', '222']]) + `<h4>Bút toán của ví dụ</h4><ul><li>Bút toán dưới đây chỉ chuyển giá trị đang ghi trên sổ (cột Giá trị trên sổ đơn vị ở Bước 1), giả định đơn vị còn ghi giá gốc.</li><li><b>Thiên Nga, phần Cát Tường 250:</b> Đại An có 70% Cát Tường, nên 70% × 250 = 175 ghi 221, 30% × 250 = 75 ghi 429 (TT202 Điều 42 khoản 2, Điều 45 khoản 3).</li><li><b>Nếu đơn vị đã ghi liên kết theo vốn chủ:</b> phải Revert về giá gốc trước khi chuyển, xem bài Make up và Revert.</li><li><b>Nếu khoản đầu tư đổi loại vì mua thêm hoặc bán bớt trong kỳ:</b> không dùng bảng này, xem bài Mua rẻ và mua nhiều lần, bài Đổi trạng thái.</li><li>Dòng không đổi phân loại thì không có bút toán: Hưng Thịnh của Đại An, Phúc Lâm, Phượng Hoàng.</li></ul>` + table(['Công ty', 'Đơn vị', 'Nợ', 'Có', 'Số tiền'], moi.flatMap(x => pllBut(x).map(([n, c, v]) => [x.dt, x.dv, n, c, v]))))}
      ${quiz('a-pll-bq', 'Đại An giữ 15% Hải Đăng, Cát Tường giữ 40% Hải Đăng. Tổng biểu quyết là bao nhiêu phần trăm?', 55, `
Bước 1. Xem Đại An có kiểm soát Cát Tường không: có (70%), nên Đại An quyết định cách Cát Tường bỏ phiếu.
Bước 2. Cộng nguyên phần Cát Tường nắm, không nhân 70%: 15% + 40% = 55%.
Bước 3. 55% lớn hơn 50% nên Hải Đăng là công ty con.
Căn cứ: TT202 Điều 8 khoản 1 điểm a, Điều 9 khoản 1.`)}
      ${quiz('a-pll-li', 'Vẫn Hải Đăng ở câu trên, lợi ích của Đại An là bao nhiêu phần trăm?', 43, `
Bước 1. Phần nắm trực tiếp: 15%.
Bước 2. Phần nắm qua Cát Tường phải nhân theo chuỗi: 70% × 40% = 28%.
Bước 3. Cộng lại: 15% + 28% = 43%.
Kiểm tra bằng NCI: 100% − 43% = 57%, gồm
• 45% cổ đông ngoài nắm thẳng Hải Đăng (100% − 15% − 40%)
• 12% của cổ đông ngoài Cát Tường (30% × 40%)
Lấy NCI 45% là sai, vì bỏ sót 12%. Căn cứ: TT202 Điều 9 khoản 2.`)}`; } },
  { t: 'Bảng tách chênh lệch đầu tư', r: () => `<div class="card"><h2>Tách chênh lệch khi loại trừ đầu tư</h2>
      <p>Trước khi loại trừ, tách giá trị đầu tư thành từng phần để biết mỗi đồng đi đâu. Phần còn lại phải giải thích được.</p>
      <h4>Số liệu: Đại An mua Kiến An hai lần</h4>${table(['Lần mua', 'Tỷ lệ', 'Giá mua', 'Tài sản thuần Kiến An'], [['Lần 1, đạt kiểm soát', '60%', 3100, 4500], ['Lần 2, mua thêm', '10%', 500, 4500], ['Cộng', '70%', 3600, '']], true)}<p style="margin-top:10px">Tài sản thuần 4.500 gồm vốn góp 4.000 và thặng dư 500.</p>
      <h4>Tách từng bước</h4>${buocTinh([
        ['Phần vốn góp', '', '70% × 4.000 = <b>2.800</b>'],
        ['Phần thặng dư', '', '70% × 500 = <b>350</b>'],
        ['LTTM, chỉ tính ở lần đạt kiểm soát', '', '3.100 − 60% × 4.500 = 3.100 − 2.700 = <b>400</b>'],
        ['Chênh lệch khác, do mua thêm khi đã kiểm soát', 'Trả 500 để nhận phần tài sản thuần 450.', '500 − 10% × 4.500 = 500 − 450 = <b>50</b>'],
        ['Kiểm tra', 'Cộng các phần phải ra đúng giá trị đầu tư.', '2.800 + 350 + 400 + 50 = <b>3.600</b>'],
      ])}<h4>Trình bày thành bảng</h4>
      ${table(['Đại An đầu tư vào Kiến An (70%)', 'Số tiền'], [['Giá trị đầu tư', 3600], ['Phần vốn góp: 70% × 4.000', -2800], ['Thặng dư: 70% × 500', -350], ['Lợi thế thương mại: 3.100 − 60% × 4.500', -400], ['Chênh lệch khác: 500 − 10% × 4.500', 50]], true)}
      <ul style="margin-top:10px"><li>Chênh lệch khác ở đây là mua thêm không đổi kiểm soát, xem bài Đổi trạng thái.</li><li>Nếu vốn và số đầu tư lệch vì cổ tức bằng cổ phiếu thì bảng có thêm cột điều chỉnh chênh lệch đối chiếu vốn, xem phần dưới.</li><li>Mỗi năm phải so chênh lệch khác với năm trước, phần thay đổi phải giải thích được.</li></ul></div>
      ${box('Cổ tức bằng cổ phiếu', '<p>Kiến An chia cổ tức bằng cổ phiếu 1.000 từ lợi nhuận phát sinh sau ngày mua.</p>' + buocTinh([['Trên sổ Kiến An', 'Vốn góp tăng, lợi nhuận giảm cùng số.', '4.000 + 1.000 = 5.000'], ['Trên sổ Đại An', 'Chỉ tăng số cổ phiếu, không tăng giá trị đầu tư.', 'Giá trị đầu tư không đổi'], ['Hệ quả khi loại trừ', 'Phần vốn tăng của Đại An không có khoản đầu tư nào để loại, nên chuyển sang vốn khác.', '70% × 1.000 = <b>700</b>']]) + bt('Chuyển phần vốn tăng của Đại An sang vốn khác', '70% × 1.000. NCI vẫn tính 30% trên từng thành phần vốn mới, nên không có bút toán riêng cho phần này.', [['Nợ 4111 – Vốn góp', 700, 0], ['Có 4118 – Vốn khác', 0, 700]]) + table(['Kiểm tra 4111 của Kiến An', 'Số tiền'], [['Vốn góp sau chia cổ tức', 5000], ['Loại trừ với đầu tư: 70% × 4.000', -2800], ['Chuyển sang 4118', -700], ['NCI: 30% × 5.000', -1500], ['Còn lại', 0]], true) + vonDoiNgayMua())}
      ${quiz('a-tach', 'Giá trị đầu tư 5.000, sở hữu 80%, vốn góp 5.000, thặng dư 500, LTTM 500. Chênh lệch khác là bao nhiêu?', 100, `
Bước 1. Phần vốn góp: 80% × 5.000 = 4.000.
Bước 2. Phần thặng dư: 80% × 500 = 400.
Bước 3. LTTM: 500.
Bước 4. Phần còn lại: 5.000 − 4.000 − 400 − 500 = 100. Đây là chênh lệch khác, phải giải thích được trên bảng tách.
Căn cứ: TT202 Điều 16.`)}` },
  { t: 'Make up và Revert', r: () => `<div class="card"><h2>Make up và Revert</h2>
      <p>Mỗi đơn vị chỉ biết phần mình đầu tư, nên phân loại ở đơn vị có thể khác phân loại trên tập đoàn.</p><h4>Định nghĩa</h4><ul><li><b>Make up (ghi bổ sung)</b> là bút toán trên bảng hợp nhất, dùng khi một công ty con đang ghi khoản đầu tư theo giá gốc, thường là đầu tư khác, nhưng tập đoàn xếp là công ty liên kết. Tập đoàn tính thêm phần lãi, lỗ theo phương pháp vốn chủ mà công ty con chưa ghi.</li><li><b>Revert (ghi đảo)</b> là bút toán trên bảng hợp nhất, dùng khi một đơn vị đã ghi khoản đầu tư theo phương pháp vốn chủ, nhưng tập đoàn xếp là công ty con hoặc đầu tư khác. Tập đoàn đảo phần vốn chủ đơn vị đã ghi, đưa khoản đầu tư về giá gốc.</li></ul>${table(['So sánh', 'Make up', 'Revert'], [['Đơn vị đang ghi', 'Giá gốc', 'Vốn chủ'], ['Tập đoàn cần', 'Vốn chủ', 'Giá gốc, để loại trừ như công ty con hoặc để trình bày là đầu tư khác'], ['Vì sao phải làm', 'Lãi, lỗ của công ty liên kết chưa được tính', 'Về công ty con: lãi, lỗ đã vào qua cộng ngang nên đang tính hai lần. Về đầu tư khác: loại này không theo vốn chủ'], ['Ví dụ trong bài', 'Khoản 5% Mỹ Hòa: 100 thành 160', 'Khoản Quang Minh: 150 về 100']])}<p>Make up và Revert là tên gọi trong giấy tờ làm việc (WP), không phải thuật ngữ của TT202. TT202 chỉ quy định cách làm.</p><h4>Khi nào Make up, khi nào Revert</h4><p>Phải hỏi hai câu: tập đoàn xếp khoản này vào loại nào, và báo cáo đơn vị nộp lên <b>đã ghi theo vốn chủ hay còn giá gốc</b>. Báo cáo riêng thường ghi giá gốc. Báo cáo hợp nhất của công ty con có liên kết thì đã ghi vốn chủ.</p>
      ${table(['Đơn vị đang phân loại', 'Tập đoàn phân loại, cùng thời điểm', 'Việc phải làm'], [['Đầu tư khác, giá gốc', 'Liên kết', '<b>Make up:</b> chuyển 228 sang 222, rồi tính vốn chủ'], ['Liên kết, còn giá gốc', 'Liên kết', 'Vẫn phải tính vốn chủ, như bài Công ty liên kết'], ['Liên kết, đã ghi vốn chủ', 'Liên kết', 'Không điều chỉnh'], ['Liên kết, đã ghi vốn chủ', 'Công ty con, vì đơn vị khác trong tập đoàn nắm phần kiểm soát', '<b>Revert</b> về giá gốc, chuyển 222 sang 221, rồi loại trừ như công ty con'], ['Liên kết, đã ghi vốn chủ', 'Đầu tư khác', '<b>Revert</b> về giá gốc, chuyển 222 sang 228'], ['Liên kết hoặc đầu tư khác, giá gốc', 'Công ty con', 'Không có gì để Revert, chỉ phân loại lại sang 221'], ['Công ty con, giá gốc', 'Liên kết, vì tập đoàn chứng minh được là không có quyền kiểm soát', '<b>Make up:</b> chuyển 221 sang 222, rồi tính vốn chủ. Nếu báo cáo đơn vị nộp lên đã hợp nhất từng dòng thì phải đảo phần hợp nhất đó trước']])}<p>Dòng cuối ít gặp, vì công ty con của đơn vị thường cũng là công ty con của tập đoàn. Nắm trên 50% quyền biểu quyết mà không kiểm soát là trường hợp đặc biệt, phải chứng minh được (TT202 Điều 9 khoản 1).</p><h4>Đừng nhầm với đổi trạng thái theo thời gian</h4><p>Bảng trên chỉ dùng khi hai cấp phân loại khác nhau <b>ở cùng một thời điểm</b>. Nếu khoản đầu tư thật sự đổi loại vì mua thêm hoặc bán bớt thì không Revert, vì phần vốn chủ trước ngày đổi là lãi thật của tập đoàn.</p>${table(['Thay đổi thật', 'Cách làm', 'Học ở bài'], [['Liên kết thành công ty con do mua thêm', 'Giữ phần vốn chủ đến ngày kiểm soát, rồi đánh giá lại khoản cũ theo giá trị hợp lý (TT202 Điều 16 khoản 1 điểm b)', 'Mua rẻ và mua nhiều lần'], ['Đầu tư khác thành liên kết do mua thêm', 'Tính vốn chủ từ ngày trở thành liên kết (TT202 Điều 62 khoản 3)', 'Công ty liên kết'], ['Liên kết thành đầu tư khác do bán bớt', 'Dừng vốn chủ từ ngày đó, phần còn lại ghi theo giá trị hợp lý, chênh lệch vào kết quả kinh doanh (TT202 Điều 63 khoản 1 điểm b)', '–']])}<p>Căn cứ của Make up và Revert: TT202 Điều 46 khoản 1 điểm a, c, khoản 2 điểm d, đ; Điều 60 khoản 1; Điều 61 khoản 3.</p><p>Trong các bút toán dưới đây, <b>LK</b> là chỉ tiêu Phần lãi hoặc lỗ trong công ty liên doanh, liên kết (PL, mã số 27); <b>NCI</b> là chỉ tiêu Lợi nhuận sau thuế của cổ đông không kiểm soát (PL, mã số 62). 222, 221, 228, 421, 429 nằm trên BS.</p></div>
      ${box('Make up', '<p><b>Tình huống:</b> Đại An giữ 25% Mỹ Hòa. Cát Tường giữ 5%, đang ghi 228 số 100. Từ ngày tập đoàn có ảnh hưởng đáng kể, lãi thuộc phần 5% là 60, trong đó năm nay 20.</p>' + buocTinh([['Xét trên tập đoàn', 'Đủ ảnh hưởng đáng kể, nên phần 5% của Cát Tường cũng thành liên kết.', '25% + 5% = 30%'], ['Chuyển tài khoản', 'Đưa giá gốc từ 228 sang 222.', '100'], ['Tách lãi theo thời gian', 'Lãi năm trước vào 421 và NCI, lãi năm nay vào KQKD.', '60 − 20 = 40 của các năm trước'], ['Chia lãi năm trước cho mẹ và NCI', 'Khoản đầu tư nằm ở Cát Tường, cổ đông ngoài giữ 30% Cát Tường.', ['Mẹ: 70% × 40 = 28', 'NCI: 30% × 40 = 12']], ['Lãi năm nay', 'Ghi đủ 20 vào LK. Sau đó tách phần của cổ đông ngoài Cát Tường bằng một bút toán riêng.', '30% × 20 = 6'], ['Giá trị đầu tư sau Make up', '', '100 + 40 + 20 = <b>160</b>']]) +
        bt('Phân loại lại', 'Đưa khoản đầu tư sang liên kết.', [['Nợ 222 – Đầu tư liên kết', 100, 0], ['Có 228 – Đầu tư khác', 0, 100]]) +
        bt('Tính theo vốn chủ', 'Ghi các số đã tính ở trên: 40 của năm trước chia 28 và 12, 20 của năm nay vào KQKD.', [['Nợ 222 – Đầu tư liên kết', 60, 0], ['Có 421 – LNCPP', 0, 28], ['Có 429 – NCI', 0, 12], ['Có LK – Phần lãi liên kết (PL, mã số 27)', 0, 20]]) +
        bt('Tách phần NCI trong lãi năm nay', '30% × 20 = 6. Thiếu bút toán này thì lãi của công ty mẹ thừa 6.', [['Nợ NCI – Lợi nhuận sau thuế của cổ đông không kiểm soát (PL, mã số 62)', 6, 0], ['Có 429 – NCI', 0, 6]]) +
        '<h4>Năm đầu và các năm sau</h4><ul><li><b>Năm đầu có ảnh hưởng đáng kể:</b> chỉ có lãi năm nay, nên chỉ ghi LK và tách NCI. Chưa có vế 421.</li><li><b>Từ năm thứ hai:</b> lãi các năm trước ghi vào 421 và 429, lãi năm nay ghi LK.</li><li><b>Phân loại lại 228 sang 222:</b> năm nào cũng lặp lại, vì sổ Cát Tường vẫn ghi 228.</li><li><b>Mỹ Hòa chia cổ tức:</b> Cát Tường đã ghi 515, nên hợp nhất ghi Nợ 515, Có 222.</li></ul>')}
      ${box('Revert', '<p><b>Tình huống:</b> Bảo Tín đang ghi Quang Minh theo vốn chủ: giá gốc 100, đã cộng thêm 50 phần lãi (30 của các năm trước, 20 của năm nay), nên 222 đang là 150.</p>' + buocTinh([['Xét trên tập đoàn', 'Quang Minh là con của Cát Tường nên đã hợp nhất toàn bộ.'], ['Tìm phần bị tính trùng', 'Lãi của Quang Minh đã vào qua cộng ngang, nên 50 Bảo Tín ghi thêm là tính hai lần.', '50'], ['Tách theo thời gian rồi đảo', 'Phần các năm trước ghi Nợ 421, phần năm nay ghi Nợ LK.', '30 + 20 = <b>50</b>'], ['Đưa giá gốc sang công ty con', 'Còn lại đúng giá gốc, chuyển sang 221 rồi loại trừ với vốn chủ Quang Minh.', '150 − 50 = <b>100</b>'], ['Loại NCI trùng', 'Báo cáo hợp nhất của Cát Tường coi Bảo Tín là cổ đông ngoài, nên 50 này đang nằm trong NCI. Trên tập đoàn, Bảo Tín là đơn vị nội bộ, phải chuyển 50 về phần của mẹ.', '30 + 20 = <b>50</b>']]) +
        bt('Đảo vốn chủ của đơn vị', 'Trong 50 có 30 của các năm trước và 20 năm nay.', [['Nợ 421 – LNCPP', 30, 0], ['Nợ LK – Phần lãi liên kết (PL, mã số 27)', 20, 0], ['Có 222 – Đầu tư liên kết', 0, 50]]) +
        bt('Chuyển giá gốc sang công ty con', 'Bảo Tín do Đại An sở hữu 100% nên chuyển cả 100 sang 221.', [['Nợ 221 – Đầu tư công ty con', 100, 0], ['Có 222 – Đầu tư liên kết', 0, 100]]) +
        bt('Loại NCI trùng sau Revert', 'Chuyển 50 từ NCI về phần của mẹ: 30 của các năm trước vào 421, 20 năm nay vào lãi.', [['Nợ 429 – NCI', 50, 0], ['Có 421 – LNCPP', 0, 30], ['Có NCI – Lợi nhuận sau thuế của cổ đông không kiểm soát (PL, mã số 62)', 0, 20]]) +
        '<ul><li><b>Khi nào ghi:</b> Cát Tường nộp báo cáo đã hợp nhất Quang Minh. Nếu tập đoàn hợp nhất thẳng từ báo cáo riêng của Quang Minh và đã tính NCI theo tổng tỷ lệ trực tiếp và gián tiếp thì NCI không trùng, không ghi.</li><li><b>Quên bút toán này:</b> phần của mẹ thiếu 50, NCI thừa 50, tổng vốn chủ vẫn đúng nên khó phát hiện.</li><li><b>Phần giá gốc 100:</b> cũng đang nằm trong NCI của Cát Tường. Loại khi loại trừ đầu tư: Nợ 429 100, Có 221 100 (giả sử không có LTTM).</li><li><b>Quang Minh lỗ:</b> ghi ngược lại.</li><li><b>Đơn vị nắm khoản đầu tư có cổ đông ngoài:</b> phần chuyển về cũng phải chia cho họ. Ở đây Bảo Tín do Đại An sở hữu 100% nên không phải chia.</li></ul>' +
        '<h4>Nếu đơn vị nắm khoản đầu tư có cổ đông ngoài</h4><p>Vẫn số 50 đó (30 các năm trước, 20 năm nay), nhưng khoản đầu tư do Cát Tường nắm. Khi Cát Tường ghi tăng 50, cổ đông ngoài của Cát Tường đã được chia 30%. Đảo 50 thì phải đảo cả phần đã chia (TT202 Điều 46 khoản 2 điểm đ):</p>' +
        table(['Bút toán', 'Nợ', 'Có', 'Số', 'Cách tính'], [['Đảo vốn chủ', '421: 30 và LK (PL, mã số 27): 20', '222', 50, '30 + 20'], ['Đảo NCI các năm trước', '429', '421', 9, '30% × 30'], ['Đảo NCI năm nay', '429', 'NCI (PL, mã số 62)', 6, '30% × 20']]) +
        '<h4>Nếu đơn vị đã ghi giảm vì lỗ</h4><p>Đảo theo chiều ngược lại. Đơn vị đã ghi giảm 50, gồm 30 các năm trước và 20 năm nay: Nợ 222 50, Có 421 30, Có LK (PL, mã số 27) 20.</p>' +
        '<h4>Nếu đơn vị đã nhận cổ tức</h4><p>Vẫn số ở tình huống trên, nhưng Bảo Tín đã nhận cổ tức 15 từ Quang Minh: 5 của các năm trước, 10 năm nay. Theo vốn chủ, cổ tức được trừ vào khoản đầu tư, nên 222 đang là 150 − 15 = 135. Ngoài các bút toán trên, ghi thêm:</p>' + GO('222, 421, 515 của Bảo Tín. NCI trên báo cáo hợp nhất của Cát Tường.') +
        table(['Bút toán', 'Nợ', 'Có', 'Số', 'Vì sao'], [['Trả lại cổ tức đã trừ vào 222', '222', '421: 5 và 515: 10', 15, 'Đưa 222 về giá gốc: 135 + 15 − 50 = 100'], ['Loại cổ tức nội bộ năm nay', '515', '421', 10, 'Quang Minh là công ty con, nên cổ tức là nội bộ, như bài Cổ tức nội bộ'], ['Trả lại NCI phần cổ tức', '421', '429', 15, 'Báo cáo hợp nhất của Cát Tường đã trừ 15 vào NCI. Cộng với bút toán loại NCI trùng, NCI giảm 50 − 15 = 35']]) +
        '<h4>Nếu Revert về đầu tư khác</h4><p>Đơn vị ghi giảm 50 vì lỗ như trên, giá gốc 100, nên 222 đang là 50. Tập đoàn xếp khoản này là đầu tư khác. Đầu tư khác không theo vốn chủ, nên sau khi về giá gốc phải xét dự phòng. Giả sử mức tổn thất phải trích cũng là 50:</p>' + GO('222, 228, 421 và phần lãi liên kết mà đơn vị đang ghi. Dự phòng ghi thêm trên bảng hợp nhất.') +
        table(['Bút toán', 'Nợ', 'Có', 'Số', 'Vì sao'], [['Đảo vốn chủ', '222', '421: 30 và LK (PL, mã số 27): 20', 50, 'Về giá gốc: 50 + 50 = 100'], ['Chuyển sang đầu tư khác', '228', '222', 100, 'Đúng chỉ tiêu trên tập đoàn'], ['Trích dự phòng', '421: 30 và 635: 20', '2292', 50, 'Phần các năm trước vào 421, phần năm nay vào chi phí tài chính']]) +
        '<ul><li><b>Bỏ bước dự phòng:</b> khoản đầu tư đang lỗ lại hiện đủ giá gốc 100, lợi nhuận của tập đoàn thừa 50 (30 các năm trước, 20 năm nay).</li><li><b>Mức dự phòng</b> tính riêng theo quy định về TK 2292, không mặc định bằng số vừa đảo.</li><li><b>Báo cáo đơn vị nộp lên đã có dự phòng cho khoản này:</b> chỉ ghi phần còn thiếu.</li></ul><h4>Năm đầu và các năm sau</h4><ul><li><b>Năm đơn vị mới ghi vốn chủ lần đầu:</b> chỉ đảo LK, chưa có vế 421.</li><li><b>Từ năm thứ hai:</b> phần các năm trước đảo qua 421, phần năm nay đảo qua LK. Còn chênh lệch phân loại thì năm nào cũng phải lập lại.</li><li><b>Đơn vị đã ghi chênh lệch tỷ giá hoặc đánh giá lại tài sản theo vốn chủ:</b> đảo cả các phần đó qua 413, 412, để 222 về đúng giá gốc.</li></ul>')}
      ${box('Khi công ty liên kết âm vốn', '<p>Khi Make up, chỉ ghi giảm khoản đầu tư đến 0 rồi dừng, không ghi thành số âm (TT202 Điều 62 khoản 8). Cách theo dõi phần lỗ chưa ghi và xử lý khoản trả nợ thay: xem bài Công ty liên kết, phần Theo VAS 07.</p>')}
      ${labHtml('mk')}
      ${quiz('a-mk', 'Phần lãi Make up trong tình huống trên làm giá trị đầu tư tăng bao nhiêu (chưa tính phân loại lại)?', 60, `
Bước 1. Lấy tổng lãi thuộc phần 5% từ ngày đầu tư: 60.
Bước 2. Tách lãi các năm trước: 60 − 20 = 40. Khoản đầu tư nằm ở Cát Tường nên chia 70% × 40 = 28 cho mẹ, 30% × 40 = 12 cho NCI.
Bước 3. Lãi năm nay 20, ghi vào Phần lãi trong công ty liên kết.
Bước 4. Giá trị đầu tư tăng: 40 + 20 = 60.
Căn cứ: TT202 Điều 61 khoản 3, Điều 62 khoản 1.`)}` },
  { t: 'Mua rẻ và mua nhiều lần', r: () => `<div class="card"><h2>Mua rẻ và mua qua nhiều giai đoạn</h2>
      <p>Hai tình huống: mua rẻ, và mua nhiều lần mới đạt kiểm soát (TT202 Điều 10 khoản 9, Điều 15, Điều 16).</p></div>
      ${box('Lãi mua rẻ', '<p><b>Tình huống:</b> Đại An mua 100% Rạng Đông giá 800. Vốn Rạng Đông 1.000, giá trị hợp lý bằng giá trị ghi sổ.</p>' + buocTinh([['Tính phần Đại An nhận được', '', '100% × 1.000 = 1.000'], ['So với giá mua', 'Trả ít hơn nhận, nên là mua rẻ.', '1.000 − 800 = <b>200</b>'], ['Soát lại trước khi ghi lãi', 'Xem lại việc xác định giá trị hợp lý và giá phí (VAS 11 đoạn 55).'], ['Ghi lãi', 'Chênh lệch còn lại sau khi soát ghi ngay vào KQKD.', 'Có 711: 200']]) + bt('Loại trừ đầu tư, ghi lãi mua rẻ', 'Lãi ghi vào thu nhập khác trong kỳ mua, các kỳ sau đi qua 421 (TT202 Điều 16).', [['Nợ 4111 – Vốn góp', 1000, 0], ['Có 221 – Đầu tư vào công ty con', 0, 800], ['Có 711 – Thu nhập khác', 0, 200]]))}
      ${box('Mua nhiều lần, trước đó là liên kết', '<h4>Số liệu</h4>' + table(['Sao Mai', 'Số tiền'], [['Phần 30% cũ: giá gốc', 300], ['Phần 30% cũ: giá trị theo vốn chủ', 380], ['Phần 30% cũ: giá trị hợp lý', 420], ['Giá mua thêm 40%, đạt kiểm soát', 600], ['Giá trị hợp lý tài sản thuần', 1300]]) + '<h4>Tính từng bước</h4>' + buocTinh([['Đưa phần cũ từ giá gốc lên vốn chủ', 'Phần này ghi vào 421, không qua KQKD.', '380 − 300 = <b>80</b>'], ['Đưa phần cũ từ vốn chủ lên giá trị hợp lý', 'Phần này ghi vào KQKD.', '420 − 380 = <b>40</b>'], ['Tính giá phí trên hợp nhất', 'Phần cũ theo giá trị hợp lý cộng giá mua mới.', '420 + 600 = <b>1.020</b>'], ['Tính phần của Đại An trong tài sản thuần', 'Tổng tỷ lệ 30% + 40% = 70%.', '70% × 1.300 = <b>910</b>'], ['Tính LTTM', '', '1.020 − 910 = <b>110</b>']]) + table(['Tính LTTM', 'Số tiền'], [['Phần cũ theo giá trị hợp lý', 420], ['Giá phí lần mua mới', 600], ['Giá phí trên hợp nhất', 1020], ['70% × 1.300', -910], ['LTTM', 110]], true) + bt('Chênh lệch từ giá gốc lên vốn chủ', '380 − 300 ghi vào vốn chủ, không qua KQKD.', [['Nợ 221 – Đầu tư vào công ty con', 80, 0], ['Có 421 – LNCPP', 0, 80]]) + bt('Chênh lệch từ vốn chủ lên giá trị hợp lý', '420 − 380 ghi vào KQKD kỳ đạt kiểm soát, các kỳ sau đi qua 421.', [['Nợ 221 – Đầu tư vào công ty con', 40, 0], ['Có 515 – Doanh thu tài chính', 0, 40]]) + bt('Loại trừ đầu tư sau khi đánh giá lại phần cũ', 'Khoản đầu tư nay là 300 + 80 + 40 + 600 = 1.020. NCI: 30% × 1.300 = 390.', [['Nợ Vốn chủ của Sao Mai theo giá trị hợp lý', 1300, 0], ['Nợ 279 – LTTM', 110, 0], ['Có 221 – Đầu tư vào công ty con', 0, 1020], ['Có 429 – NCI', 0, 390]]) + '<h4>Phần cũ là liên kết hay đầu tư khác, tăng hay giảm</h4><p>Ví dụ trên là liên kết và giá trị tăng. Các trường hợp khác:</p>' + GO('221 của công ty mẹ, đang ghi theo giá gốc.') + table(['Phần cũ', 'Chênh lệch', 'Bút toán năm đạt kiểm soát'], [['Liên kết: từ giá gốc lên vốn chủ', 'Tăng', 'Nợ 221 / Có 421. Phần tăng do tỷ giá thì Có 413, do đánh giá lại tài sản thì Có 412'], ['Liên kết: từ giá gốc xuống vốn chủ', 'Giảm', 'Nợ 421 / Có 221. Phần giảm do tỷ giá thì Nợ 413, do đánh giá lại tài sản thì Nợ 412'], ['Liên kết: từ vốn chủ sang giá trị hợp lý', 'Tăng', 'Nợ 221 / Có 515'], ['Liên kết: từ vốn chủ sang giá trị hợp lý', 'Giảm', 'Nợ 635 / Có 221'], ['Đầu tư khác: từ giá gốc sang giá trị hợp lý, không có bước vốn chủ', 'Tăng', 'Nợ 221 / Có 515'], ['Đầu tư khác: từ giá gốc sang giá trị hợp lý, không có bước vốn chủ', 'Giảm', 'Nợ 635 / Có 221']]) + '<p>Các năm sau ghi 421 thay cho 515 và 635 (TT202 Điều 15 khoản 1, Điều 16 khoản 1).</p><h4>Hai nguồn nói khác nhau về giá phí</h4><ul><li><b>VAS 11 đoạn 25:</b> tổng chi phí các giao dịch đơn lẻ.</li><li><b>TT202 Điều 10 và 15:</b> đánh giá lại phần cũ theo giá trị hợp lý. Ví dụ trên theo cách này.</li></ul>')}
      ${quiz('a-bp', 'Mua 80% giá 700. Giá trị hợp lý tài sản thuần 1.000. Lãi mua rẻ là bao nhiêu?', 100, `
Bước 1. Phần của bên mua trong giá trị hợp lý tài sản thuần: 80% × 1.000 = 800.
Bước 2. So với giá mua: 700 thấp hơn 800, nên là mua rẻ.
Bước 3. Lãi mua rẻ: 800 − 700 = 100.
Trước khi ghi phải soát lại giá trị hợp lý và giá phí. Phần còn lại ghi vào thu nhập khác.
Căn cứ: TT202 Điều 2 khoản 9, Điều 10 khoản 9; VAS 11 đoạn 55.`)}
      ${quiz('a-step', 'Phần cũ 20% theo giá trị hợp lý 300, mua thêm 40% giá 700. Giá trị hợp lý tài sản thuần 1.500. LTTM là bao nhiêu?', 100, `
Bước 1. Tính giá phí trên hợp nhất. Phần cũ lấy theo giá trị hợp lý: 300 + 700 = 1.000.
Bước 2. Tính tổng tỷ lệ: 20% + 40% = 60%.
Bước 3. Phần của mẹ trong tài sản thuần: 60% × 1.500 = 900.
Bước 4. LTTM: 1.000 − 900 = 100.
Căn cứ: TT202 Điều 10 khoản 9 điểm b, Điều 15.`)}` },
  { t: 'Vốn công ty con biến động', r: () => `<div class="card"><h2>Vốn công ty con biến động</h2>
      <p>Các giao dịch này làm phần sở hữu của mẹ và NCI đổi mà không mất kiểm soát. Cách làm chung (TT202 Điều 17, 54):</p><ol class="ds-buoc"><li>Tính phần của mẹ trong tài sản thuần trước giao dịch.</li><li>Tính phần của mẹ sau giao dịch, theo tỷ lệ mới.</li><li>Lấy phần tăng hoặc giảm, trừ số mẹ góp thêm nếu có.</li><li>Ghi chênh lệch thẳng vào 421, đối ứng 429. Không qua KQKD.</li></ol><p>Chiều bút toán tùy kết quả bước 3. Hai ví dụ dưới đều là trường hợp mẹ thiệt.</p>${GO(CHIA_NCI)}${table(['Kết quả', 'Ý nghĩa', 'Bút toán'], [['Phần của mẹ tăng ít hơn số góp thêm, hoặc giảm', 'Mẹ thiệt, NCI được lợi', 'Nợ 421 / Có 429'], ['Phần của mẹ tăng nhiều hơn số góp thêm', 'Mẹ được lợi, NCI thiệt', 'Nợ 429 / Có 421']])}</div>
      ${box('Công ty con huy động thêm vốn', '<p><b>Tình huống:</b> Tân Phú có tài sản thuần 1.000, Đại An giữ 60%. Tân Phú huy động thêm 500: Đại An góp 400, NCI góp 100 (TT202 Điều 54).</p><h4>Bước A: tính tỷ lệ mới</h4><p>Tỷ lệ tính theo số cổ phần, không theo số tiền. Giả định Tân Phú có 100 cổ phần, phát hành thêm 25 cổ phần giá 20.</p>' + table(['Số cổ phần', 'Đại An', 'NCI', 'Cộng'], [['Trước phát hành', '60', '40', '100'], ['Mua thêm, giá 20', '20 (trả 400)', '5 (trả 100)', '25'], ['Sau phát hành', '80', '45', '125'], ['Tỷ lệ mới', '80 / 125 = 64%', '45 / 125 = 36%', '100%']], true) + '<h4>Bước B: tính chênh lệch của Đại An</h4>' + buocTinh([['Phần của Đại An trước', '', '60% × 1.000 = 600'], ['Tài sản thuần sau huy động', '', '1.000 + 500 = 1.500'], ['Phần của Đại An sau', '', '64% × 1.500 = 960'], ['Phần tăng thêm', '', '960 − 600 = 360'], ['So với số đã góp', 'Góp 400 mà phần của mình chỉ tăng 360.', '360 − 400 = <b>−40</b>']]) + '<h4>Vì sao Đại An thiệt 40</h4><ul><li>Giá trị sổ sách trước phát hành: 1.000 / 100 = 10 mỗi cổ phần. Giá phát hành là 20, cao hơn sổ sách.</li><li>Đại An mua 20 / 25 = 80% số cổ phần mới, nhiều hơn tỷ lệ 60% đang giữ, nên trả phần lớn khoản cao hơn đó.</li><li>Khoản trả cao hơn chia đều cho mọi cổ phần: sau phát hành mỗi cổ phần đáng 1.500 / 125 = 12. Đại An có 80 × 12 = 960, NCI có 45 × 12 = 540.</li><li>Nếu hai bên mua đúng 60/40 thì tỷ lệ không đổi và không có chênh lệch.</li></ul><h4>Tóm tắt</h4>' + table(['Phần của Đại An', 'Số tiền'], [['Sau: 64% × 1.500', 960], ['Trước: 60% × 1.000', -600], ['Tăng thêm', 360], ['Vốn góp thêm', -400], ['Chênh lệch', -40]], true) + bt('Phần tăng nhỏ hơn vốn góp', 'Kiểm tra NCI: từ 40% × 1.000 = 400 lên 540, tăng 140 trong khi chỉ góp 100, thừa đúng 40.', [['Nợ 421 – LNCPP', 40, 0], ['Có 429 – NCI', 0, 40]]))}
      ${box('Công ty con mua cổ phiếu quỹ', '<p><b>Tình huống:</b> Ưu Việt có tài sản thuần 1.000, Đại An giữ 60%. Ưu Việt mua từ NCI 20% số cổ phiếu, giá 300 (TT202 Điều 17).</p>' + buocTinh([['Tài sản thuần sau khi mua', 'Tiền trả ra làm tài sản thuần giảm.', '1.000 − 300 = 700'], ['Tỷ lệ mới của Đại An', 'Cổ phiếu quỹ không tính vào mẫu số: 100% − 20% = 80%.', '60 / 80 = <b>75%</b>'], ['Phần của Đại An trước', '', '60% × 1.000 = 600'], ['Phần của Đại An sau', '', '75% × 700 = 525'], ['Chênh lệch', 'Tỷ lệ tăng nhưng phần giá trị lại giảm, vì trả cho NCI giá cao hơn sổ sách.', '525 − 600 = <b>−75</b>']]) + table(['Phần của Đại An', 'Số tiền'], [['Sau: 75% × 700', 525], ['Trước: 60% × 1.000', -600], ['Giảm', -75]], true) + bt('Bỏ cổ phiếu quỹ của công ty con', 'Mua từ NCI nên trừ hết vào phần của NCI. Các kỳ sau, khi Ưu Việt còn giữ cổ phiếu quỹ, vẫn ghi lại.', [['Nợ 429 – NCI', 300, 0], ['Có 419 – Cổ phiếu mua lại của chính mình', 0, 300]]) + bt('Phần của mẹ giảm', 'Các kỳ sau đi qua 421 lũy kế.', [['Nợ 421 – LNCPP', 75, 0], ['Có 429 – NCI', 0, 75]]) + '<h4>Đối chiếu NCI</h4>' + table(['NCI tại Ưu Việt', 'Cách tính', 'Số tiền'], [['Trước khi mua', '40% × 1.000', 400], ['Tiền trả cho NCI', 'Nợ 429 / Có 419', -300], ['Phần chuyển từ mẹ sang', 'Nợ 421 / Có 429', 75], ['Sau khi mua', '25% × 700', 175]], true) + '<p>Căn cứ: TT202 Điều 17 khoản 1; Phụ lục 3, ví dụ 3 (bút toán c và d).</p>')}
      ${box('Cổ tức ưu đãi của NCI', '<p>Trước hết xem cổ phiếu ưu đãi được phân loại là gì (TT202 Điều 23, 24):</p><ul><li><b>Là nợ:</b> cổ tức là chi phí tài chính, không điều chỉnh.</li><li><b>Là vốn chủ:</b> tách cổ tức ưu đãi trước khi chia phần phổ thông, và trước khi trích quỹ.</li></ul><h4>Ví dụ Vạn Xuân, ưu đãi là vốn chủ</h4>' + buocTinh([['Tách cổ tức ưu đãi', 'Toàn bộ ưu đãi do NCI giữ.', '500 − 50 = 450'], ['Chia phần phổ thông', 'NCI giữ 30% phổ thông.', '30% × 450 = 135'], ['Cộng hai phần của NCI', '', '50 + 135 = <b>185</b>']]) + table(['Vạn Xuân, NCI giữ 30% phổ thông và toàn bộ ưu đãi', 'Số tiền'], [['Lợi nhuận sau thuế', 500], ['Cổ tức ưu đãi', -50], ['Phần còn lại', 450], ['NCI: 50 + 30% × 450', 185]]) + bt('Tách phần lãi của NCI, gồm cổ tức ưu đãi', 'Chỉ chia lợi nhuận năm nay, không sửa sổ Vạn Xuân.', [['Nợ LNST của cổ đông không kiểm soát', 185, 0], ['Có 429 – NCI', 0, 185]]) + '<p>Căn cứ: TT202 Điều 23; Phụ lục 3, ví dụ 7.</p>')}
      ${quiz('a-rs', 'Con có 100 cổ phần, tài sản thuần 2.000, mẹ 50%. Con phát hành 25 cổ phần giá 40 (thu 1.000), mẹ mua 20 (góp 800), tỷ lệ mẹ thành 56%. Phần tăng của mẹ thấp hơn vốn góp bao nhiêu?', 120, `
Bước 1. Tỷ lệ mới theo số cổ phần: (50 + 20) / 125 = 56%.
Bước 2. Phần của mẹ trước: 50% × 2.000 = 1.000.
Bước 3. Tài sản thuần sau huy động: 2.000 + 1.000 = 3.000.
Bước 4. Phần của mẹ sau: 56% × 3.000 = 1.680.
Bước 5. Phần tăng: 1.680 − 1.000 = 680.
Bước 6. So với số đã góp: 800 − 680 = 120. Ghi Nợ 421: 120, Có 429: 120, không qua lãi lỗ.
Kiểm tra bên NCI: góp 200 mà phần tăng 44% × 3.000 − 1.000 = 320, thừa đúng 120.
Căn cứ: TT202 Điều 54.`)}
      ${quiz('a-pref', 'Lợi nhuận sau thuế 1.000, cổ tức ưu đãi của NCI 100, NCI giữ 20% phổ thông. Lợi ích NCI trong kỳ là bao nhiêu?', 280, `
Bước 1. Chia cổ tức ưu đãi trước. Cả 100 thuộc NCI.
Bước 2. Lợi nhuận còn lại cho cổ phiếu phổ thông: 1.000 − 100 = 900.
Bước 3. Phần phổ thông của NCI: 20% × 900 = 180.
Bước 4. Tổng của NCI: 100 + 180 = 280.
Căn cứ: TT202 Điều 23 khoản 1 điểm b.`)}` },
  { t: 'Đổi trạng thái', r: () => `<div class="card"><h2>Mất kiểm soát và đổi tỷ lệ</h2>
      <h4>Số liệu</h4>${table(['Hoa Sen', 'Số liệu'], [['Đại An đang giữ', '60%, giá gốc 600'], ['Tài sản thuần ngày mua', '1.000, không có LTTM'], ['Tài sản thuần ngày bán', '1.500'], ['Đại An bán', '20%, giá 400'], ['Còn lại', '40%, là liên kết']])}
      <h4>So lãi bán trên hai báo cáo</h4>${buocTinh([
        ['Lãi trên BCTC riêng', 'Giá vốn là giá gốc của phần bán: 600 × 20 / 60 = 200.', '400 − 200 = <b>200</b>'],
        ['Lãi trên hợp nhất', 'Giá vốn là phần tài sản thuần chuyển đi: 20% × 1.500 = 300.', '400 − 300 = <b>100</b>'],
        ['Phải giảm lãi khi hợp nhất', 'Phần này là lãi các năm trước, đã vào hợp nhất rồi.', '200 − 100 = <b>100</b>'],
      ])}
      ${table(['Lãi bán', 'Số tiền'], [['BCTC riêng: 400 − 200 giá gốc', 200], ['Hợp nhất: 400 − 20% × 1.500', 100], ['Phải giảm lãi khi hợp nhất', 100]])}</div>
      ${box('Bút toán từ ngày mất kiểm soát', '<h4>Tính từng số trong bút toán</h4>' + buocTinh([['Giá trị phần 40% còn lại trên hợp nhất', 'Theo vốn chủ.', '40% × 1.500 = 600'], ['Giá gốc phần 40% trên sổ riêng', '', '600 × 40 / 60 = 400'], ['Tăng khoản đầu tư liên kết', '', 'Nợ 222: 600 − 400 = <b>200</b>'], ['Giảm lãi bán', 'Số đã tính ở bảng trên.', 'Nợ 515: <b>100</b>'], ['Ghi lại lãi các năm trước', '', 'Có 421: 200 + 100 = <b>300</b>'], ['Đối chiếu', 'Đúng bằng lãi sau ngày mua của phần 60%, đã vào hợp nhất các năm trước.', '60% × (1.500 − 1.000) = 300']]) + bt('Dừng hợp nhất, phần còn lại theo vốn chủ', 'Ghi các số đã tính ở trên.', [['Nợ 222 – Đầu tư liên kết', 200, 0], ['Nợ 515 – Lãi bán', 100, 0], ['Có 421 – LNCPP', 0, 300]]) + '<h4>Lưu ý</h4><ul><li>Kết quả kinh doanh của Hoa Sen chỉ hợp nhất đến ngày mất kiểm soát.</li><li>Ví dụ giả định không có LTTM và cổ tức.</li><li>Nếu còn LTTM chưa phân bổ thì phải xóa <b>toàn bộ</b> và trừ vào lãi (TT202 Điều 49, Điều 50 khoản 3 điểm b):</li></ul><p class="tinh">Lãi hợp nhất = số thu − tài sản thuần chuyển giao − LTTM chưa phân bổ</p><h4>Sau khi bán còn lại bao nhiêu</h4><p>Hoa Sen chỉ là dòng thứ hai của bảng. Các trường hợp còn lại xử lý khác:</p>' + table(['Sau khi bán', 'Phần còn lại', 'Lãi, lỗ bán', 'LTTM chưa phân bổ', 'Căn cứ TT202'], [['Vẫn kiểm soát', 'Tiếp tục hợp nhất toàn bộ', 'Vào 421', 'Giảm theo tỷ lệ bán trên tỷ lệ đang giữ', 'Điều 48 khoản 2, Điều 50 khoản 2'], ['Mất kiểm soát, còn là liên kết', 'Theo vốn chủ, tính cả phần thay đổi từ ngày kiểm soát', 'Vào KQKD', 'Xóa hết', 'Điều 48 khoản 3, Điều 52 khoản 1'], ['Mất kiểm soát, chỉ còn là đầu tư khác', 'Theo giá gốc, không có bút toán vốn chủ', 'Vào KQKD', 'Xóa hết', 'Điều 48 khoản 4, Điều 52 khoản 2'], ['Bán hết', 'Không còn', 'Vào KQKD', 'Xóa hết', 'Điều 48 khoản 5, Điều 53']]) + '<p style="margin-top:10px"><b>Bán hết, hoặc phần còn lại là đầu tư khác:</b> sổ riêng thường lãi nhiều hơn hợp nhất, vì hợp nhất đã ghi lãi của công ty con các năm trước. Phần chênh ghi trên bảng hợp nhất: Nợ 515 của công ty mẹ / Có 421. Sổ riêng lãi ít hơn thì ghi ngược lại (TT202 Điều 53 khoản 1 điểm b).</p>' + '<h4>Bán xa hay gần ngày lập báo cáo</h4><p>Khi mất kiểm soát, TT202 cho chọn một trong hai cách (Điều 50 khoản 3 điểm d, Điều 52, Điều 53):</p><ul><li><b>Bán xa ngày lập báo cáo:</b> chỉ hợp nhất KQKD đến ngày bán, không cộng tài sản và nợ của công ty con. Ví dụ Hoa Sen theo cách này.</li><li><b>Bán gần ngày lập báo cáo:</b> hợp nhất toàn bộ như chưa bán, rồi ghi bút toán thoái vốn để đưa tài sản, nợ, LTTM và NCI ra, và loại KQKD từ ngày bán đến cuối kỳ.</li></ul>' + GO('515, 221 của công ty mẹ; tài sản, nợ của công ty con. LTTM và NCI chỉ có trên hợp nhất.') + table(['Bút toán thoái vốn khi bán gần ngày lập báo cáo', 'Ghi khoản nào'], [['Nợ', 'Tiền hoặc phải thu từ việc bán; 222 phần còn lại theo vốn chủ (nếu thành liên kết); 429; các khoản nợ phải trả của công ty con'], ['Có', 'Các tài sản của công ty con; 279 số chưa phân bổ'], ['Chênh lệch', 'Lãi: Có 515. Lỗ: Nợ 635']]) + '<p style="margin-top:10px">Trước đó phải đưa báo cáo riêng của công ty mẹ về như chưa bán (TT202 Điều 52 khoản 1.2, Điều 53 khoản 2).</p>' + viDuBanHet())}
      ${box('Mua thêm khi vẫn kiểm soát', '<p><b>Tình huống:</b> Đại An mua thêm 10% giá 180 khi tài sản thuần là 1.500. Kiểm soát không đổi nên không tạo LTTM mới (TT202 Điều 10 khoản 10, Điều 14 khoản 2).</p>' + buocTinh([['NCI giảm', 'Phần tài sản thuần chuyển từ NCI sang mẹ.', '10% × 1.500 = <b>150</b>'], ['So với số đã trả', 'Đại An trả nhiều hơn phần nhận được.', '180 − 150 = <b>30</b>'], ['Ghi chênh lệch vào 421', 'TT202 Điều 10 khoản 10 coi đây là giao dịch vốn chủ sở hữu, không qua KQKD.', 'Nợ 421: 30']]) + bt('Giảm NCI, chênh lệch vào 421', 'Ghi các số đã tính ở trên.', [['Nợ 429 – NCI', 150, 0], ['Nợ 421 – LNCPP', 30, 0], ['Có 221 – Đầu tư công ty con', 0, 180]]))}
      ${box('NCI khi tỷ lệ đổi giữa năm', '<p><b>Tình huống:</b> Liên Minh có NCI 40% đến 30/6. Ngày 1/7 Đại An mua thêm 10% từ cổ đông ngoài. Liên Minh lãi 100 trong 6 tháng đầu, 200 trong 6 tháng cuối, và chia cổ tức 50 với ngày đăng ký cuối cùng trong tháng 9. Đây là số riêng của ví dụ này, khác tỷ lệ Liên Minh ở bài Phạm vi và tỷ lệ.</p>' + buocTinh([['Tính tỷ lệ NCI từ 1/7', '', '40% − 10% = 30%'], ['Lãi 6 tháng đầu nhân tỷ lệ cũ', '', '100 × 40% = 40'], ['Lãi 6 tháng cuối nhân tỷ lệ mới', '', '200 × 30% = 60'], ['Cổ tức nhân tỷ lệ tại ngày được quyền nhận cổ tức', 'Ngày đăng ký cuối cùng là tháng 9, sau ngày đổi tỷ lệ (TT99 Phụ lục II, đầu tư vào đơn vị khác, mục 5.2).', '50 × 30% = 15'], ['Cộng lại', '', '40 + 60 − 15 = <b>85</b>']]) + '<h4>Trình bày thành bảng</h4>' + table(['Khoản', 'Liên Minh', 'Tỷ lệ NCI', 'Phần NCI'], [['Lãi 6 tháng đầu', 100, '40%', 40], ['Lãi 6 tháng cuối', 200, '30%', 60], ['Cổ tức, ngày đăng ký cuối cùng tháng 9', -50, '30%', -15], ['Ảnh hưởng tới NCI', 250, '', 85]], true) + '<h4>Lưu ý</h4><ul><li><b>Khi đổi tỷ lệ do bán bớt:</b> lấy BCTC của công ty con tại ngày bán (TT202 Điều 50 khoản 1).</li><li><b>Công ty con phát hành thêm cổ phiếu cho người ngoài:</b> so phần sở hữu của mẹ và NCI trước và sau khi phát hành, chênh lệch với số vốn góp thêm ghi vào 421 (TT202 Điều 54). Xem bài Vốn công ty con biến động.</li><li>Việc chia giai đoạn phải cuốn tiếp sang các năm sau, nên cần giữ bảng theo từng thành phần vốn.</li></ul>')}
      ${calcHtml('nci')}
      ${quiz('a-nci2', 'Lãi 300 trước ngày đổi tỷ lệ với NCI 20%, lãi 100 sau đó với NCI 50%. Phần lãi của NCI là bao nhiêu?', 110, `
Bước 1. Giai đoạn trước ngày đổi: 300 × 20% = 60.
Bước 2. Giai đoạn sau ngày đổi: 100 × 50% = 50.
Bước 3. Cộng hai giai đoạn: 60 + 50 = 110.
Không dùng một tỷ lệ cho cả năm.`)}
      ${box('Bán bớt khi vẫn kiểm soát', banBotVanKiemSoat())}
      ${box('Hợp nhất nhiều cấp', '<p>Khi công ty con có báo cáo hợp nhất riêng (TT202 Điều 43 đến 45):</p><ol class="ds-buoc"><li>Xác định rõ tập đoàn nhặt số nào: báo cáo hợp nhất của cấp 1, hay BCTC riêng của từng công ty.</li><li>Dùng báo cáo hợp nhất của cấp 1: cấp 1 đã loại đầu tư, LTTM, NCI và giao dịch nội bộ trong nhóm của mình. Công ty mẹ chỉ loại tiếp khoản đầu tư vào cấp 1 và giao dịch giữa nhóm đó với phần còn lại của tập đoàn.</li><li>Dùng BCTC riêng của từng công ty: công ty mẹ phải tự loại đủ các khoản trên cho cả cấp 1 và cấp 2.</li></ol>')}
      ${quiz('a-loss', 'Bán 30% giá 700 và mất kiểm soát, tài sản thuần lúc bán 2.000, không có LTTM. Lãi trên KQKD hợp nhất là bao nhiêu?', 100, `
Bước 1. Tìm giá vốn của phần bán trên hợp nhất. Đó là phần tài sản thuần tương ứng, không phải giá gốc trên sổ riêng: 30% × 2.000 = 600.
Bước 2. Lãi: 700 − 600 = 100.
Nếu còn LTTM chưa phân bổ thì trừ thêm phần đó.
Nếu bán mà vẫn kiểm soát thì 100 ghi thẳng vào 421, không qua KQKD (TT202 Điều 51).
Căn cứ: TT202 Điều 10 khoản 12, Điều 49.`)}` },
  { t: 'Chuyển giao trong tập đoàn', r: () => `<div class="card"><h2>Chuyển giao công ty con trong tập đoàn</h2>
      <p>Đây là hợp nhất dưới sự kiểm soát chung, không phải thoái đầu tư (TT202 Điều 48, 55, 56).</p><ul><li><b>Không đổi:</b> số hợp nhất về bản chất, LTTM ban đầu.</li><li><b>Phải làm hai việc:</b> loại lãi, lỗ của bên bán; ghi lại phần chia giữa mẹ và NCI.</li></ul>
      <h4>Số liệu</h4>${table(['Nội dung', 'Số liệu'], [['Đại An giữ Cát Tường', '70%, NCI 30%'], ['Cát Tường giữ Xuân Hòa', '100%, giá gốc 500'], ['Tài sản thuần Xuân Hòa', '600'], ['Cát Tường bán Xuân Hòa cho Đại An', '650, bằng tiền']])}</div>
      ${box('Con cấp 2 thành con cấp 1', buocTinh([['Tính lãi của Cát Tường phải loại', 'Bán trong tập đoàn nên lãi chưa có thật.', '650 − 500 = <b>150</b>'], ['Phần NCI trước khi bán', 'Cát Tường đang có Xuân Hòa.', '30% × 600 = 180'], ['Phần NCI sau khi bán', 'Cát Tường đổi Xuân Hòa lấy tiền.', '30% × 650 = 195'], ['NCI tăng, phần của mẹ giảm cùng số', '', '195 − 180 = <b>15</b>']]) + bt('Loại lãi của Cát Tường', '650 − 500. Các kỳ sau ghi Nợ 421 thay cho Nợ 515.', [['Nợ 515 – Doanh thu tài chính', 150, 0], ['Có 221 – Đầu tư vào công ty con', 0, 150]]) + table(['Phần của NCI', 'Số tiền'], [['Trước: 30% × 600 tài sản thuần Xuân Hòa', 180], ['Sau: 30% × 650 tiền Cát Tường nhận', 195], ['NCI tăng', 15]], true) + bt('Ghi lại phần sở hữu', 'NCI tăng thì phần của mẹ giảm tương ứng.', [['Nợ 421 – LNCPP', 15, 0], ['Có 429 – NCI', 0, 15]]) + '<h4>Khác với ví dụ 20a, Phụ lục 3 TT202</h4><p>Ví dụ 20a so phần của NCI trên tài sản thuần theo BCTC riêng, trong đó còn cả giá gốc khoản đầu tư vào con cấp 2. Tính theo cách đó, số của bài này ra khác:</p>' + table(['Cách tính', 'Thay đổi của NCI', 'Bút toán'], [['Bài này: đã bỏ giá gốc khoản đầu tư', '195 − 180 = 15', 'Nợ 421 / Có 429: 15'], ['Ví dụ 20a: còn giá gốc khoản đầu tư', '30% × 150 lãi bán − 180 = −135', 'Nợ 429 / Có 421: 135']]) + '<ul><li>Hai số lệch nhau 150 = 30% × 500, là phần của NCI trong giá gốc Xuân Hòa.</li><li>Bài giữ số 15 vì khi đó NCI cuối kỳ bằng đúng 30% tài sản thuần Cát Tường sau khi bán.</li><li>Ở ví dụ 20a, NCI cuối kỳ là 34.000, còn nhân tỷ lệ trực tiếp ra 40% × 97.500 + 10% × 40.000 = 43.000. Phần lệch 9.000 = 40% × 22.500 giá gốc khoản đầu tư.</li></ul><h4>Các trường hợp ngược lại</h4><p>Ví dụ trên là bán có lãi và phần của mẹ giảm. TT202 Điều 55 khoản 2 nêu đủ các chiều:</p>' + GO('515, 635 của bên bán (con cấp 1); 221 của bên mua (công ty mẹ). 421 đối ứng 429 chỉ chia lại giữa công ty mẹ và NCI.') + table(['Trường hợp', 'Năm phát sinh', 'Các năm sau'], [['Con cấp 1 bán có lãi', 'Nợ 515 / Có 221', 'Nợ 421 / Có 221'], ['Con cấp 1 bán lỗ', 'Nợ 221 / Có 635', 'Nợ 221 / Có 421'], ['Phần của mẹ giảm, NCI tăng', 'Nợ 421 / Có 429', 'Ghi lại như năm trước'], ['Phần của mẹ tăng, NCI giảm', 'Nợ 429 / Có 421', 'Ghi lại như năm trước']]))}
      ${box('Con cấp 1 thành con cấp 2', '<p>Ngược lại, Đại An bán công ty con cho một công ty con khác (TT202 Điều 56). Cách loại lãi, lỗ tùy cách hợp nhất:</p>' + GO('515, 635 của Đại An (bên bán).') + table(['Cách hợp nhất', 'Loại lãi, lỗ của Đại An'], [['Hợp nhất trực tiếp với cấp 2', 'Loại ngay trong bút toán loại trừ đầu tư'], ['Dùng báo cáo hợp nhất của cấp 1, có lãi', 'Loại riêng: Nợ 515, Có 421'], ['Dùng báo cáo hợp nhất của cấp 1, có lỗ', 'Loại riêng: Nợ 421, Có 635']]) + '<h4>Hai việc còn lại</h4><ul><li><b>LTTM:</b> phần phát sinh thêm trên báo cáo của cấp 1 phải đưa về mức ban đầu, tức giảm 279 trên bảng hợp nhất. Chỉ làm khi dùng báo cáo hợp nhất của cấp 1 (TT202 Điều 56 khoản 2 điểm b).</li><li><b>NCI:</b> so phần của NCI trong giá phí bên mua với phần của NCI trong tài sản thuần được bán, rồi ghi trên bảng hợp nhất (TT202 Điều 56 khoản 2 điểm c):</li></ul>' + table(['Phần của NCI trong giá phí so với trong tài sản thuần', 'Bút toán'], [['Nhỏ hơn', 'Nợ 421 / Có 429'], ['Lớn hơn', 'Nợ 429 / Có 421']]) + '<p style="margin-top:10px"><b>Điều 56 và ví dụ 20b ghi ngược chiều nhau.</b> Lời văn Điều 56 khoản 2 điểm c ghi: nhỏ hơn thì Nợ 429 / Có 421, lớn hơn thì Nợ 421 / Có 429. Ví dụ 20b, Phụ lục 3 có phần trong giá phí lớn hơn mà ghi Nợ 429 / Có 421. Bài theo ví dụ 20b, vì ghi như vậy thì NCI cuối kỳ mới khớp (xem phần đối chiếu dưới).</p>' + viDuCap1XuongCap2())}
      ${quiz('a-reorg', 'Con 80% bán con cấp 2 (tài sản thuần 1.000) cho mẹ giá 1.200. NCI tăng bao nhiêu?', 40, `
Bước 1. Phần của NCI trước khi bán. Con cấp 2 thuộc con 80%, NCI hưởng 20% tài sản thuần: 20% × 1.000 = 200.
Bước 2. Phần của NCI sau khi bán. Con 80% nay cầm 1.200 tiền: 20% × 1.200 = 240.
Bước 3. NCI tăng: 240 − 200 = 40.
Bước 4. Phần của mẹ giảm đúng số đó: Nợ 421: 40, Có 429: 40.
Căn cứ: TT202 Điều 55.`)}` },
  { t: 'Sáp nhập công ty con', r: () => `<div class="card"><h2>Sáp nhập công ty con vào công ty mẹ</h2>
      <p><b>Tình huống:</b> Quế Lâm là con 100% của Đại An, giá gốc đầu tư 1.000. Đại An nhận sáp nhập Quế Lâm, tài sản 1.800 và nợ 500 theo giá trị ghi sổ.</p>
      <h4>Chọn cách ghi: hỏi hai câu</h4><ol class="ds-buoc"><li>Giao dịch có thỏa mãn định nghĩa hoạt động kinh doanh của VAS 11 (phần thuật ngữ) không?</li><li>Các bên có dưới kiểm soát chung không (VAS 11 đoạn 03 điểm b, 10)?</li></ol><p>Căn cứ: TT99 Điều 23 khoản 1, điểm a2 chia cách ghi, điểm a4 quy định cách xử lý chênh lệch với giá phí.</p>
      ${table(['Trường hợp', 'Ghi tài sản, nợ nhận về', 'Chênh lệch với giá phí'], [['Hoạt động kinh doanh, dưới kiểm soát chung', 'Giá trị ghi sổ trên BCTC riêng của bên bị sáp nhập', 'Vào 4118, định kỳ kết chuyển sang 421 không quá 10 năm'], ['Hoạt động kinh doanh, không dưới kiểm soát chung', 'Phương pháp mua theo VAS 11 (đoạn 36)', 'LTTM hoặc bất lợi thương mại'], ['Không phải hoạt động kinh doanh', 'Như mua một nhóm tài sản hoặc tài sản thuần', 'Không áp dụng hai dòng trên']])}</div>
      ${box('Dưới kiểm soát chung', buocTinh([['Tính tài sản thuần nhận về', 'Theo giá trị ghi sổ.', '1.800 − 500 = <b>1.300</b>'], ['So với giá phí', 'Giá phí là khoản đầu tư đang ghi trên sổ Đại An.', '1.300 − 1.000 = <b>300</b>'], ['Ghi chênh lệch vào 4118', 'Tài sản thuần lớn hơn giá phí nên ghi bên Có. Không có LTTM.', 'Có 4118: 300'], ['Kết chuyển hằng năm sang 421', 'Chọn đường thẳng 10 năm, mức tối đa.', '300 / 10 = <b>30</b>']]) + bt('Đại An nhận tài sản thuần của Quế Lâm', 'Dừng ghi nhận khoản đầu tư theo giá trị ghi sổ.', [['Nợ Các tài sản nhận về', 1800, 0], ['Có Các khoản nợ nhận về', 0, 500], ['Có 221 – Đầu tư vào công ty con', 0, 1000], ['Có 4118 – Vốn khác', 0, 300]]) + bt('Kết chuyển hằng năm', 'Nếu giá phí lớn hơn tài sản thuần thì 4118 dư Nợ và bút toán này đảo chiều.', [['Nợ 4118 – Vốn khác', 30, 0], ['Có 421 – LNST chưa phân phối', 0, 30]]))}
      ${box('Không dưới kiểm soát chung', table(['Giả sử mua từ bên ngoài', 'Số tiền'], [['Giá phí', 1500], ['Giá trị hợp lý tài sản thuần', -1400], ['LTTM', 100]], true) + '<ul style="margin-top:10px"><li><b>Giá phí lớn hơn:</b> chênh lệch là LTTM. Trên sổ riêng, LTTM do mua tài sản thuần không hình thành quan hệ mẹ con ghi vào 242 (TT99 Phụ lục II, trừ trường hợp dưới kiểm soát chung).</li><li><b>Giá phí nhỏ hơn:</b> chênh lệch là bất lợi thương mại, xem xét lại các số đã xác định, phần còn lại ghi ngay vào lãi: Có 711 (VAS 11 đoạn 55).</li></ul>' + bt('Nhận tài sản thuần mua từ bên ngoài', 'Giả sử trả ngay bằng tiền. Tài sản thuần 1.400 ghi theo từng tài sản, từng khoản nợ.', [['Nợ Tài sản thuần nhận về, theo giá trị hợp lý', 1400, 0], ['Nợ 242 – LTTM', 100, 0], ['Có 112 – Tiền gửi ngân hàng', 0, 1500]]))}
      ${box('Giao dịch nội bộ và thuế', '<h4>Loại giao dịch nội bộ</h4><p>Sau khi nhận bàn giao tài sản thuần của công ty con, công ty mẹ phải loại trừ các giao dịch nội bộ về mua bán hàng hóa, dịch vụ, TSCĐ trước khi lập BCTC riêng của kỳ sáp nhập (TT99 Điều 23 khoản 1 điểm a5).</p><h4>Hai việc về thuế</h4><p>TT99 Điều 23 khoản 1 điểm a6 tách riêng:</p><ul><li><b>Thuế phải nộp</b> của giao dịch nội bộ xác định theo pháp luật thuế.</li><li><b>Thuế hoãn lại:</b> khi loại lãi, lỗ chưa thực hiện làm giá trị ghi sổ khác cơ sở tính thuế, ghi thuế hoãn lại cho phần chênh (VAS 17 đoạn 09).</li></ul><h4>Ví dụ</h4><p>Trong năm, Đại An bán cho Quế Lâm lô hàng giá vốn 100, giá bán 150. Đến ngày sáp nhập Quế Lâm chưa bán ra, nên lô hàng về lại Đại An với giá trị ghi sổ 150, nằm trong số tài sản 1.800.</p>' + buocTinh([['Loại lãi chưa thực hiện', 'Ghi khi lập BCTC riêng của Đại An. 511, 632 là số Đại An đã ghi khi bán, 156 là hàng vừa nhận về.', ['150 − 100 = 50', 'Nợ 511: 150, Có 632: 100, Có 156: 50']], ['Giá trị hàng trên sổ', '', '150 − 50 = 100'], ['Xem cơ sở tính thuế theo pháp luật thuế', 'Có hai khả năng.', ['Vẫn là 150: chênh lệch tạm thời 150 − 100 = 50, ghi Nợ 243, Có 821: 50 × thuế suất', 'Cũng xác định lại là 100: không có chênh lệch, không ghi']]]) + bt('Loại công nợ giữa hai bên', 'Quế Lâm còn nợ Đại An 200; sau sáp nhập hai số này nằm trên cùng một sổ. Bút toán này minh họa thêm, không nằm trong số tài sản 1.800 ở trên.', [['Nợ 331 – Phải trả', 200, 0], ['Có 131 – Phải thu', 0, 200]]))}
      ${box('Trình bày trên BCTC của bên nhận sáp nhập', table(['Báo cáo', 'Năm nay hoặc số cuối năm', 'Năm trước hoặc số đầu năm'], [['Báo cáo tình hình tài chính', 'Tổng hợp phần nhận về', 'Không đổi'], ['KQKD', 'Chỉ số của bên bị sáp nhập từ thời điểm sáp nhập', 'Không đổi']]))}
      ${quiz('a-mg1', 'Sáp nhập dưới kiểm soát chung: giá phí 900, tài sản thuần ghi sổ 1.200, kết chuyển đều 10 năm. Mỗi năm kết chuyển bao nhiêu?', 30, `
Bước 1. Ghi tài sản, nợ theo giá trị ghi sổ, không ghi LTTM.
Bước 2. Chênh lệch ghi vào 4118: 1.200 − 900 = 300.
Bước 3. Kết chuyển đều 10 năm sang 421: 300 / 10 = 30 mỗi năm.
Căn cứ: TT99 Điều 23 khoản 1 điểm a4(i).`)}
      ${quiz('a-mg2', 'Sáp nhập không dưới kiểm soát chung: giá phí 2.000, giá trị hợp lý tài sản thuần 1.750. LTTM là bao nhiêu?', 250, `
Bước 1. Không dưới kiểm soát chung thì dùng phương pháp mua: tài sản, nợ ghi theo giá trị hợp lý (VAS 11 đoạn 36).
Bước 2. Sáp nhập nhận toàn bộ nên không nhân tỷ lệ.
Bước 3. LTTM: 2.000 − 1.750 = 250.
Căn cứ: TT99 Điều 23 khoản 1 điểm a4(ii).`)}` },
  { g: 'Nâng cao: giao dịch nội bộ', t: 'Thu chi khác chỉ tiêu', r: () => `<div class="card"><h2>Thu chi nội bộ khác chỉ tiêu</h2>
      <ul><li><b>Bút toán mẫu</b> cho hàng bán nội bộ (TT202 Điều 26): Nợ doanh thu bán hàng, Có giá vốn hàng bán.</li><li><b>Vấn đề:</b> bên mua có thể ghi giao dịch vào chỉ tiêu khác, như chi phí quản lý, chi phí bán hàng. Dùng nguyên bút toán mẫu thì tổng lợi nhuận vẫn đúng nhưng giá vốn và chi phí sai.</li></ul>
      <h4>Cách làm (TT202 Điều 32 khoản 3)</h4><ol class="ds-buoc"><li>Xem bên bán ghi doanh thu hay thu nhập ở tài khoản nào. Ghi Nợ đúng tài khoản đó.</li><li>Xem bên mua ghi chi phí ở tài khoản nào. Ghi Có đúng tài khoản đó.</li><li>Nếu đã lỡ ghi bút toán mẫu thì ghi thêm bút toán sửa dòng.</li></ol></div>
      ${box('Các tình huống', bt('Phí nhãn hiệu', 'Đại An ghi doanh thu 120, Bảo Tín ghi chi phí quản lý 120.', [['Nợ 511 – Doanh thu', 120, 0], ['Có 642 – Chi phí quản lý', 0, 120]]) +
        bt('Sửa bút toán tự động', 'Tự động đã Có 632 số 80 nhưng bên mua ghi 642.', [['Nợ 632 – Giá vốn', 80, 0], ['Có 642 – Chi phí quản lý', 0, 80]]) +
        bt('Bút toán chung ghi vào 642 nhưng bên mua ghi 641', 'Trong ví dụ, các đơn vị ghi phí nhãn hiệu vào 642 nên bút toán chung ghi Có 642. Đơn vị ghi 641 thì phải chuyển lại (TT202 Điều 32 khoản 3).', [['Nợ 642 – Chi phí quản lý', 50, 0], ['Có 641 – Chi phí bán hàng', 0, 50]]) +
        bt('Thu nhập khác với chi phí bán hàng', 'Cát Tường ghi thu nhập khác 30, Đông Hải ghi chi phí bán hàng 30.', [['Nợ 711 – Thu nhập khác', 30, 0], ['Có 641 – Chi phí bán hàng', 0, 30]]) +
        bt('Phí chỉ ghi ở một phía', 'Đông Hải ghi chi phí quản lý 15 và phải trả người bán (Đại An) 15, Đại An chưa ghi doanh thu. Ghi thêm phía thiếu rồi mới loại trừ cả cặp.', [['Nợ 131 – Phải thu khách hàng (Đông Hải)', 15, 0], ['Có 511 – Doanh thu', 0, 15]]) +
        bt('Rồi loại trừ cả cặp', 'Sau khi hai bên đã khớp, loại doanh thu với chi phí và loại công nợ giữa hai bên.', [['Nợ 511 – Doanh thu', 15, 0], ['Có 642 – Chi phí quản lý', 0, 15], ['Nợ 331 – Phải trả người bán (Đại An)', 15, 0], ['Có 131 – Phải thu khách hàng (Đông Hải)', 0, 15]]))}
      ${box('Khi đối ứng nằm trên tài sản', '<p>Nếu bên trả không ghi vào chi phí thì phải loại đúng chỗ đang ghi:</p>' + GO('doanh thu, giá vốn của bên bán; 241 hoặc chi phí của bên trả.') + table(['Bên trả đã ghi vào', 'Bút toán loại', 'Căn cứ'], [['241, công trình đang làm', 'Nợ 511 / Có 632 (giá vốn của bên bán), Có 241 (phần lãi)', 'TT202 Điều 28; có số ở bài Công trình và tài sản nội bộ'], ['352, dự phòng bảo hành lập trong năm nay', 'Nợ 511 / Có 641', 'TT202 Điều 41, TT43/2026 sửa'], ['352, dự phòng bảo hành lập từ năm trước', 'Nợ 511 / Có 421', 'TT202 Điều 41']]))}
      ${quiz('a-off', 'Bút toán tự động loại 500 vào 632, nhưng bên mua ghi 641 số 200. Phải sửa bao nhiêu từ 632 sang 641?', 200, `
Bước 1. Xem bút toán tự động đã ghi gì: Có 632 số 500, vì giả định bên mua ghi hết vào 632.
Bước 2. So với thực tế: bên mua ghi 200 vào 641. Vậy 632 bị giảm thừa 200, còn 641 chưa được giảm.
Bước 3. Sửa: Nợ 632: 200 (trả lại phần giảm thừa), Có 641: 200 (giảm đúng chỉ tiêu).
Căn cứ: TT202 Điều 32 khoản 3.`)}` },
  { t: 'Dự phòng nội bộ', r: () => `<div class="card"><h2>Dự phòng nội bộ và thuế hoãn lại</h2>
      <p>Công nợ và đầu tư nội bộ đã loại trừ thì dự phòng cho chúng cũng phải hoàn (TT202 Điều 34, 35). Ví dụ Đại An trích dự phòng 100 cho khoản phải thu Cát Tường, thuế suất giả định 20%:</p>${buocTinh([
        ['Hoàn dự phòng', 'Khoản phải thu không còn trên hợp nhất, nên dự phòng cũng không còn. Chi phí giảm, lợi nhuận tăng.', '<b>100</b>'],
        ['Ghi thuế hoãn lại phải trả', 'Lợi nhuận hợp nhất cao hơn số đã tính thuế ở đơn vị.', '100 × 20% = <b>20</b>'],
        ['Lợi nhuận sau thuế tăng', '', '100 − 20 = <b>80</b>'],
      ])}</div>
      ${box('Năm phát sinh', bt('Hoàn dự phòng phải thu nội bộ', 'Đại An trích 100 cho khoản phải thu Cát Tường.', [['Nợ 2293 – Dự phòng phải thu', 100, 0], ['Có 642 – Chi phí quản lý', 0, 100]]) +
        bt('Thuế hoãn lại', '100 × 20%.', [['Nợ 821 – Chi phí thuế', 20, 0], ['Có 347 – Thuế hoãn lại phải trả', 0, 20]]) +
        bt('Hoàn dự phòng đầu tư vào công ty con', 'Đại An trích 200 cho khoản đầu tư vào Bảo Tín.', [['Nợ 2292 – Dự phòng đầu tư', 200, 0], ['Có 635 – Chi phí tài chính', 0, 200]]) +
        bt('Thuế của khoản hoàn dự phòng đầu tư', '200 × 20%, nếu đây là chênh lệch tạm thời.', [['Nợ 821 – Chi phí thuế', 40, 0], ['Có 347 – Thuế hoãn lại phải trả', 0, 40]]))}
      ${box('Xử lý theo từng loại', GO('đơn vị đã trích dự phòng.') + table(['Dự phòng cho', 'Trên hợp nhất', 'Thuế hoãn lại'], [['Phải thu nội bộ, đã được trừ khi tính thuế', 'Hoàn: Nợ 2293 / Có 642', 'Nợ 821 / Có 347'], ['Phải thu nội bộ, không được trừ khi tính thuế', 'Hoàn: Nợ 2293 / Có 642', 'Không'], ['Đầu tư vào công ty con', 'Hoàn: Nợ 2292 / Có 635', 'Nợ 821 / Có 347, trừ chênh lệch vĩnh viễn'], ['Liên doanh, liên kết theo vốn chủ', 'Hoàn: Nợ 2292 / Có 635, vì vốn chủ đã phản ánh lỗ', 'Nợ 821 / Có 347, trừ chênh lệch vĩnh viễn'], ['Đầu tư khác ngoài tập đoàn', 'Giữ nguyên', 'Không phát sinh']]) + '<ul style="margin-top:10px"><li>Nếu hệ thống tự tính thuế cho cả chênh lệch vĩnh viễn thì phải đảo phần đó: Nợ 347 / Có 821.</li><li>Dự phòng trích từ năm trước mà còn số dư: ghi Có 421 thay cho 642 và 635; thuế ghi Nợ 421 thay cho 821 (TT202 Điều 35, 37).</li><li>Khi đơn vị được đầu tư cũng là một công ty mẹ, căn cứ trích dự phòng trên sổ riêng là BCTC hợp nhất của công ty đó (TT99 Phụ lục II, tài khoản 229).</li></ul>')}
      ${box('Năm sau: mang sang qua 421', '<ul><li>Bảng hợp nhất lập lại từ đầu mỗi năm, nên phải ghi lại khoản đã hoàn năm trước.</li><li>Khoản đó thuộc KQKD năm trước, nên năm nay đi qua 421, không qua KQKD.</li></ul><p class="tinh">Ảnh hưởng tới 421 đầu kỳ: 100 − 20 = <b>80</b></p>' +
        bt('Mang sang dự phòng phải thu', 'Còn số dư thì vẫn phải hoàn.', [['Nợ 2293 – Dự phòng phải thu', 100, 0], ['Có 421 – LNCPP', 0, 100]]) +
        bt('Mang sang thuế', 'Đi cùng khoản trên.', [['Nợ 421 – LNCPP', 20, 0], ['Có 347 – Thuế hoãn lại phải trả', 0, 20]]))}
      ${box('Năm đơn vị hoàn nhập một phần', '<p><b>Tình huống:</b> Đại An hoàn 30 trong số 100 đã trích, ghi giảm chi phí. Trên hợp nhất khoản dự phòng chưa từng tồn tại.</p>' + buocTinh([['Ghi lại số đã hoàn từ năm trước', '', 'Có 421: <b>100</b>'], ['Loại số dư còn lại cuối năm', '', 'Nợ 2293: 100 − 30 = <b>70</b>'], ['Đảo khoản đơn vị ghi giảm chi phí năm nay', 'Với tập đoàn không có khoản hoàn nhập này.', 'Nợ 642: <b>30</b>'], ['Tính thuế đi kèm', 'Thuế hoãn lại giảm theo số dư dự phòng.', ['Đầu năm: 100 × 20% = 20', 'Cuối năm: 70 × 20% = 14', 'Giảm chi phí thuế năm nay: 20 − 14 = 6']]]) +
        bt('Loại số dư và khoản hoàn nhập', 'Nợ 642 đảo khoản hoàn nhập trong kỳ. Có 421 là số đã đảo từ năm trước.', [['Nợ 2293 – Dự phòng phải thu', 70, 0], ['Nợ 642 – Chi phí quản lý', 30, 0], ['Có 421 – LNCPP', 0, 100]]) +
        bt('Thuế đi kèm', 'Năm trước 100 × 20% = 20. Cuối năm còn 70 × 20% = 14.', [['Nợ 421 – LNCPP', 20, 0], ['Có 821 – Chi phí thuế', 0, 6], ['Có 347 – Thuế hoãn lại phải trả', 0, 14]]) + '<p>Dự phòng phải thu mà con nợ là liên doanh, liên kết thì giữ nguyên, vì khoản phải thu đó không bị loại trừ (TT202 Điều 34).</p>')}
      ${labHtml('dp')}
      ${calcHtml('dp')}
      ${quiz('a-dp', 'Hoàn dự phòng phải thu nội bộ 300, thuế suất 20%. Lợi nhuận sau thuế hợp nhất tăng bao nhiêu?', 240, `
Bước 1. Hoàn dự phòng: chi phí giảm 300, lợi nhuận trước thuế tăng 300.
Bước 2. Ghi thuế hoãn lại phải trả, vì khoản dự phòng đã được trừ khi tính thuế ở đơn vị: 300 × 20% = 60.
Bước 3. Lợi nhuận sau thuế tăng: 300 − 60 = 240.
Căn cứ: TT202 Điều 35 khoản 1.`)}` },
  { t: 'Hàng thành TSCĐ, góp vốn, dự phòng hàng', r: () => `<div class="card"><h2>Hàng thành TSCĐ, góp vốn bằng tài sản, dự phòng hàng tồn kho</h2>
      <p>Các ca này cùng một ý: với tập đoàn, lãi chỉ thực hiện theo hai cách (TT202 Điều 26 đến 28):</p><ul><li>Dần dần qua khấu hao, nếu bên mua dùng làm TSCĐ.</li><li>Một lần, khi bán ra ngoài tập đoàn.</li></ul><p>Thuế suất giả định 20%.</p></div>
      ${box('Hàng tồn kho thành TSCĐ', '<p><b>Tình huống:</b> Đại An bán hàng giá vốn 800 cho Bảo Tín giá 1.000. Bảo Tín dùng làm TSCĐ quản lý, khấu hao 5 năm từ đầu năm (TT202 Điều 28).</p>' + buocTinh([['Tìm lãi nội bộ trong nguyên giá', 'Với tập đoàn, nguyên giá chỉ là 800.', '1.000 − 800 = <b>200</b>'], ['Tính khấu hao thừa mỗi năm', 'Bảo Tín khấu hao trên 1.000 nên chi phí cao hơn mức đúng.', '1.000 / 5 − 800 / 5 = 200 / 5 = <b>40</b>'], ['Lãi chưa thực hiện còn lại cuối năm 1', '', '200 − 40 = <b>160</b>'], ['Tính thuế hoãn lại', 'Giá trị ghi sổ hợp nhất nhỏ hơn cơ sở thuế 160.', '160 × 20% = <b>32</b>']]) + bt('Loại doanh thu, giá vốn, lãi trong nguyên giá', 'Các kỳ sau ghi Nợ 421, Có 211 số 200.', [['Nợ 511 – Doanh thu', 1000, 0], ['Có 632 – Giá vốn', 0, 800], ['Có 211 – Nguyên giá TSCĐ', 0, 200]]) + bt('Giảm khấu hao', '200 / 5. Lãi thực hiện dần theo khấu hao.', [['Nợ 214 – Hao mòn lũy kế', 40, 0], ['Có 642 – Chi phí quản lý', 0, 40]]) + bt('Thuế hoãn lại', 'Giá trị ghi sổ hợp nhất nhỏ hơn cơ sở thuế: (200 − 40) × 20% = 32.', [['Nợ 243 – Tài sản thuế hoãn lại', 32, 0], ['Có 821 – Chi phí thuế', 0, 32]]) + '<h4>Lưu ý</h4><ul><li><b>Công ty con là bên bán:</b> phần lãi chưa thực hiện phải tính cả vào NCI, xem ví dụ dưới.</li><li><b>Nếu bán lỗ:</b> bán lỗ thường cho thấy tài sản không mang lại đủ lợi ích để bù giá gốc, nên giữ khoản lỗ. Chỉ loại trừ khi chắc chắn thu hồi được khoản lỗ đó (TT202 Điều 28 khoản 1).</li><li><b>Đã khấu hao hết mà còn dùng:</b> không còn thuế hoãn lại, nhưng nguyên giá và hao mòn vẫn đang cao hơn 200. Ghi Nợ 421 / Có 211: 200 và Nợ 214 / Có 421: 200 (TT202 Điều 28 khoản 2 điểm b, c, g).</li></ul>' + conBanTscd())}
      ${box('Góp vốn bằng tài sản vào công ty con', '<p><b>Tình huống:</b> Đại An góp TSCĐ giá trị còn lại 600, được đánh giá 800 (TT202 Điều 29).</p>' + buocTinh([['Tính lãi Đại An đã ghi trên BCTC riêng', '', '800 − 600 = <b>200</b>'], ['Loại lãi', 'Tài sản vẫn nằm trong tập đoàn nên đây là lãi chưa thực hiện. Xử lý như bán TSCĐ nội bộ.', 'Nợ 711: 200, Có 211: 200'], ['Loại trừ đầu tư', 'Ghi cùng bút toán loại trừ khoản đầu tư với vốn công ty con.']]) + bt('Loại lãi góp vốn', 'Khấu hao và thuế hoãn lại điều chỉnh tiếp như trên.', [['Nợ 711 – Thu nhập khác', 200, 0], ['Có 211 – Nguyên giá TSCĐ', 0, 200]]))}
      ${box('Dự phòng giảm giá hàng mua nội bộ', '<p><b>Tình huống:</b> bên bán giá gốc 80, bán cho bên mua 100, hàng chưa bán ra ngoài (TT202 Điều 38, 39). Giá trị thuần cuối kỳ là 70.</p>' + buocTinh([['Bên mua trích theo giá của mình', '', '100 − 70 = 30'], ['Tập đoàn cần giữ', 'Trên hợp nhất hàng ghi theo giá gốc 80.', '80 − 70 = 10'], ['Phải loại bớt', '', '30 − 10 = <b>20</b>']]) + '<p>Nếu giá trị thuần là 90, cao hơn giá gốc 80, thì tập đoàn không cần dự phòng và loại hết 10. Hai trường hợp trong một bảng:</p>' + table(['Giá trị thuần cuối kỳ', 'Bên mua trích', 'Hợp nhất giữ', 'Phải loại'], [[90, 10, 0, 10], [70, 30, 10, 20]]) + bt('Loại dự phòng', 'Trường hợp 90. Trường hợp 70 ghi cùng bút toán với số 20. Kỳ sau chưa bán chưa hoàn nhập thì ghi Có 421.', [['Nợ 2294 – Dự phòng giảm giá hàng tồn kho', 10, 0], ['Có 632 – Giá vốn', 0, 10]]) + '<h4>Lưu ý</h4><ul><li><b>Bên bán chấp nhận bán lỗ về giá trị thuần:</b> lỗ đã thực hiện nên không loại trừ. Dự phòng bên mua trích thêm cũng giữ nguyên.</li><li><b>Thuế hoãn lại:</b> Nợ 821 / Có 347 bằng số dự phòng đã loại × 20%. Trường hợp 90 là 2, trường hợp 70 là 4. Chỉ ghi khi khoản dự phòng đã được trừ khi tính thuế (TT202 Điều 38 khoản 5, Điều 39 khoản 4).</li></ul>')}
      ${box('Bảo hành do đơn vị trong tập đoàn thực hiện', bt('Loại doanh thu và chi phí bảo hành', 'Cả sản phẩm và công trình xây dựng đều dùng Có 641 (trước đây công trình dùng Có 632). Nếu bảo hành phát sinh kỳ sau kỳ lập dự phòng thì Có 421. Không ghi thuế hoãn lại (TT202 Điều 40, Điều 41 khoản 2 theo TT43/2026).', [['Nợ 511 – Doanh thu', 50, 0], ['Có 641 – Chi phí bán hàng', 0, 50]]))}
      ${quiz('a-ffa', 'Lãi nội bộ trong nguyên giá 300, khấu hao 3 năm, đã qua 1 năm. Lãi chưa thực hiện còn lại trước thuế là bao nhiêu?', 200, `
Bước 1. Lãi được coi là đã thực hiện mỗi năm qua khấu hao: 300 / 3 = 100.
Bước 2. Còn lại sau 1 năm: 300 − 100 = 200.
Căn cứ: TT202 Điều 28.`)}
      ${quiz('a-nrv', 'Giá gốc bên bán 500, giá bên mua 600, giá trị thuần 450. Dự phòng trên hợp nhất giữ bao nhiêu?', 50, `
Bước 1. Giá gốc của tập đoàn là giá gốc bên bán: 500, không phải 600.
Bước 2. Dự phòng trên hợp nhất: 500 − 450 = 50.
Bước 3. Bên mua đã trích theo giá của mình: 600 − 450 = 150.
Bước 4. Phải loại bớt: 150 − 50 = 100, còn giữ 50.
Căn cứ: TT202 Điều 39.`)}` },
  { t: 'Ngân hàng thành viên', r: () => `<div class="card"><h2>Ngân hàng thành viên</h2>
      <p>Ngân hàng Khải Hoàn là thành viên tập đoàn. Cách làm (TT202 Điều 31, 32):</p><ol class="ds-buoc"><li>Liệt kê từng khế ước và tiền gửi, vì mỗi khoản có tình trạng khác nhau (hồ sơ mẫu ${wpTag('24400.T03')}).</li><li>Xem khách hàng có thuộc tập đoàn không. Thuộc thì loại, không thuộc thì để nguyên.</li><li>Với khoản phải loại, loại đủ ba thứ: số dư, lãi trong năm, lãi dự thu và dự trả.</li></ol>
      ${table(['Khế ước', 'Số dư', 'Xử lý', 'Lý do'], [['Bảo Tín vay', 300, 'Off', 'Vay nội bộ (TT202 Điều 31 khoản 1, 2)'], ['Cát Tường vay', 80, 'Off', 'Vay nội bộ (TT202 Điều 31 khoản 1, 2)'], ['Cho vay khách hàng ngoài tập đoàn', 480, 'Không off', 'Không phải giao dịch nội bộ']])}</div>
      ${box('Bộ bút toán', bt('Tiền gửi của Đại An tại Khải Hoàn', 'Khải Hoàn ghi tiền gửi của khách hàng 500, Đại An ghi tiền gửi ngân hàng 500; hai bên khớp (WP 24400.T03, như bút toán E18).', [['Nợ 311 – Tiền gửi khách hàng tại Khải Hoàn', 500, 0], ['Có 112 – Tiền gửi ngân hàng', 0, 500]]) +
        bt('Khoản vay nội bộ', 'Bảo Tín 300 + Cát Tường 80 = 380 (TT202 Điều 31 khoản 5a).', [['Nợ 341 – Vay', 380, 0], ['Có 1283 – Cho vay', 0, 380]]) +
        bt('Lãi cho vay', 'Khải Hoàn ghi thu lãi vào doanh thu của ngân hàng (511), Bảo Tín ghi chi phí lãi vay (635). Loại đúng doanh thu, chi phí mỗi bên đã ghi (TT202 Điều 10 khoản 11 điểm đ, Điều 31 khoản 1), như bút toán E21.', [['Nợ 511 – Thu lãi cho vay', 30, 0], ['Có 635 – Chi phí lãi', 0, 30]]) +
        bt('Lãi tiền gửi', 'Đại An ghi doanh thu tài chính (515), Khải Hoàn ghi chi phí trả lãi tiền gửi vào giá vốn (632). Loại đúng doanh thu, giá vốn mỗi bên đã ghi (TT202 Điều 10 khoản 11 điểm đ, Điều 32 khoản 3), như bút toán E20.', [['Nợ 515 – Lãi tiền gửi', 25, 0], ['Có 632 – Giá vốn', 0, 25]]) +
        bt('Lãi dự thu, dự trả', 'Lãi vay nội bộ chưa trả nằm trong phải thu, phải trả cũng phải loại (TT202 Điều 31 khoản 4).', [['Nợ 335 – Lãi dự trả', 12, 0], ['Có 138 – Lãi dự thu', 0, 12]]))}
      ${labHtml('bank')}
      ${quiz('a-bank', 'Khải Hoàn cho Bảo Tín vay 300, Cát Tường vay 80, khách hàng ngoài tập đoàn vay 480. Bút toán loại khoản vay nội bộ là bao nhiêu?', 380, `
Bước 1. Chọn khế ước có bên vay trong tập đoàn: Bảo Tín 300, Cát Tường 80.
Bước 2. Cộng lại: 300 + 80 = 380.
Bước 3. Khoản 480 cho khách hàng ngoài tập đoàn vay thì để nguyên.
Căn cứ: TT202 Điều 31.`)}` },
  { t: 'Công trình và tài sản nội bộ', r: () => `<div class="card"><h2>Công trình và tài sản nội bộ</h2>
      <p><b>Tình huống:</b> Trường Sơn là nhà thầu nội bộ, xây nhà máy cho Đại An. Trong năm xuất hóa đơn 1.000, biên lãi 10%. Với tập đoàn, đây là tự xây dựng tài sản, không phải bán hàng. Lãi nằm trong giá trị tài sản phải loại hết (TT202 Điều 10 khoản 11 điểm e, Điều 28).</p>${buocTinh([
        ['Tính lãi của nhà thầu', '', '1.000 × 10% = <b>100</b>'],
        ['Tính chi phí thật của công trình', 'Giá vốn của Trường Sơn.', '1.000 − 100 = <b>900</b>'],
        ['Loại doanh thu và giá vốn nội bộ', '', 'Nợ 511: 1.000, Có 632: 900'],
        ['Giảm giá trị công trình', 'Đại An đang ghi XDCB 1.000, tập đoàn chỉ tốn 900.', 'Có 241: 100'],
        ['Ghi thuế hoãn lại', '', '100 × 20% = <b>20</b>'],
      ])}</div>
      ${box('Công trình',         bt('Doanh thu nội bộ và lãi trong XDCB', 'Trường Sơn xuất 1.000, biên lãi 10%. Lãi 100 phải loại khỏi giá trị công trình.', [['Nợ 511 – Doanh thu', 1000, 0], ['Có 632 – Giá vốn', 0, 900], ['Có 241 – XDCB dở dang', 0, 100]]) +
        bt('Thuế hoãn lại', '100 × 20%.', [['Nợ 243 – Tài sản thuế hoãn lại', 20, 0], ['Có 821 – Chi phí thuế', 0, 20]]) + '<h4>Khi nhà thầu lỗ</h4><p>Xét từng công trình (TT202 Điều 28 khoản 1; Điều 10 khoản 11 điểm e):</p><ul><li><b>Mặc định:</b> giữ nguyên khoản lỗ, không loại trừ.</li><li><b>Chắc chắn thu hồi được khoản lỗ:</b> mới loại trừ. Ghi Nợ 511 (giá bán), Nợ 241 (phần lỗ) / Có 632 (giá vốn); thuế Nợ 821 / Có 347.</li></ul><h4>Các năm sau</h4><p>Ghi trên bảng hợp nhất, dùng số của ví dụ có lãi 100:</p><ul><li><b>Công trình chưa xong:</b> Nợ 421 / Có 241: 100; thuế Nợ 243 / Có 421: 20.</li><li><b>Đã hoàn thành, chuyển sang TSCĐ:</b> Nợ 421 / Có 211: 100. Khấu hao trên phần lãi này ghi giảm mỗi năm: Nợ 214 / Có chi phí (TT202 Điều 28 khoản 2 điểm b, c).</li><li><b>Đại An còn nợ Trường Sơn:</b> loại công nợ, Nợ 331 của Đại An / Có 131 của Trường Sơn (TT202 Điều 32 khoản 1).</li></ul>')}
      ${box('Bất động sản đầu tư thành tài sản cố định', bt('Đại An cho Bảo Tín thuê tòa nhà', 'VAS 05 đoạn 12: bất động sản cho công ty mẹ hoặc công ty con khác trong tập đoàn thuê không được coi là bất động sản đầu tư trên BCTC hợp nhất. Doanh thu và chi phí thuê cũng phải loại (TT202 Điều 32 khoản 3).', [['Nợ 211 – Nguyên giá TSCĐ', 800, 0], ['Nợ 2147 – Hao mòn BĐS đầu tư', 300, 0], ['Có 217 – Bất động sản đầu tư', 0, 800], ['Có 2141 – Hao mòn TSCĐ', 0, 300]]) + bt('Loại doanh thu và chi phí thuê', 'Giả sử tiền thuê năm nay 60: Đại An ghi doanh thu cho thuê, Bảo Tín ghi chi phí quản lý. Trên tập đoàn không có giao dịch thuê nên loại cả hai phía.', [['Nợ 511 – Doanh thu', 60, 0], ['Có 642 – Chi phí quản lý', 0, 60]]))}
      ${labHtml('ct')}
      ${quiz('a-urp', 'Nhà thầu xuất 2.000 cho công trình nội bộ, biên lãi 15%. Phải giảm XDCB bao nhiêu?', 300, `
Bước 1. Lãi của nhà thầu nội bộ: 15% × 2.000 = 300.
Bước 2. Chi phí thật với tập đoàn: 2.000 − 300 = 1.700.
Bước 3. Chủ đầu tư đang ghi XDCB 2.000, nên phải giảm 300.
Căn cứ: TT202 Điều 28.`)}` },
  { g: 'Chuyên đề', t: 'Chuyển đổi ngoại tệ', r: () => `<div class="card"><h2>Chuyển đổi báo cáo ngoại tệ</h2>
      <p><b>Tình huống:</b> Hoàng Mai USD là con 80% của Đại An, lập báo cáo bằng USD. Báo cáo cuối kỳ của Hoàng Mai (nghìn USD): tài sản 1.000, nợ phải trả 400, vốn góp 500, lợi nhuận năm nay 100. Số và tỷ giá cho sẵn để làm ví dụ.</p>
      <h4>Khoản nào dùng tỷ giá nào</h4>${table(['Khoản mục', 'Tỷ giá', 'Trong ví dụ'], [['Tài sản và nợ', 'Cuối kỳ', '25'], ['KQKD', 'Thực tế; được dùng bình quân kỳ nếu chênh lệch không vượt biên độ tỷ giá giao ngay của NHNN', '24'], ['Tài sản thuần mẹ nắm tại ngày mua', 'Ghi sổ ngày mua', '20']])}<p style="margin-top:10px">Căn cứ: TT202 Điều 58 theo TT43/2026, Điều 59.</p>
      <h4>Tính từng bước</h4>${buocTinh([
        ['Quy đổi tài sản thuần theo tỷ giá cuối kỳ', '', '(1.000 − 400) × 25 = 600 × 25 = <b>15.000</b>'],
        ['Quy đổi vốn góp theo tỷ giá ngày mua', '', '500 × 20 = <b>10.000</b>'],
        ['Quy đổi lợi nhuận theo tỷ giá bình quân', '', '100 × 24 = <b>2.400</b>'],
        ['Tìm chênh lệch quy đổi', 'Ba tỷ giá khác nhau nên hai vế không bằng nhau. Phần lệch là chênh lệch quy đổi.', '15.000 − 10.000 − 2.400 = <b>2.600</b>'],
        ['Chia cho NCI', 'Cổ đông ngoài giữ 20%.', '2.600 × 20% = <b>520</b>'],
      ])}<h4>Trình bày thành bảng</h4>
      ${table(['Khoản mục', 'USD', 'Tỷ giá', 'Triệu VND'], [['Tài sản', 1000, 25, 25000], ['Nợ phải trả', -400, 25, -10000], ['Tài sản thuần', 600, 25, 15000]], true)}<br>
      ${table(['Khoản mục', 'USD', 'Tỷ giá', 'Triệu VND'], [['Vốn góp', 500, 20, 10000], ['Lợi nhuận năm nay', 100, 24, 2400], ['Chênh lệch quy đổi', '', '', 2600], ['Cộng', 600, '', 15000]], true)}
      <h4>Các bước làm mỗi kỳ</h4><ol class="ds-buoc"><li><b>Chọn nguồn tỷ giá:</b> một ngân hàng thương mại mà tập đoàn thường xuyên giao dịch (TT202 Điều 57 khoản 2).</li><li><b>Quy đổi tài sản, nợ phải trả và LTTM</b> theo tỷ giá cuối kỳ (Điều 58).</li><li><b>Quy đổi vốn chủ theo lịch sử:</b> tài sản thuần mẹ nắm tại ngày mua theo tỷ giá ghi sổ ngày mua; lợi nhuận sau ngày mua tính từ từng khoản doanh thu, chi phí; cổ tức đã trả theo tỷ giá ngày trả (Điều 58).</li><li><b>Tách chênh lệch làm hai phần:</b> lũy kế từ ngày mua đến đầu kỳ và phát sinh trong kỳ, theo từng khoản mục vốn chủ (Điều 59 khoản 1, 2).</li><li><b>Chia chênh lệch:</b> phần mẹ vào chỉ tiêu Chênh lệch tỷ giá hối đoái, phần NCI vào Lợi ích cổ đông không kiểm soát. Chênh lệch trên LTTM chưa phân bổ tính hết cho mẹ (Điều 59 khoản 3, 4).</li></ol>
      <h4>Nếu Hoàng Mai trả cổ tức trong năm</h4><p>Giả sử Hoàng Mai trả cổ tức 40 USD, tỷ giá ngày trả 24,5. Các số khác giữ như trên.</p>${buocTinh([['Tài sản thuần cuối kỳ giảm theo tiền đã trả', '', '(600 − 40) × 25 = 560 × 25 = <b>14.000</b>'], ['Quy đổi cổ tức theo tỷ giá ngày trả', 'Không dùng tỷ giá bình quân hay tỷ giá cuối kỳ (TT202 Điều 58).', '40 × 24,5 = <b>980</b>'], ['Lợi nhuận giữ lại', '', '2.400 − 980 = <b>1.420</b>'], ['Chênh lệch quy đổi', 'Vẫn là phần còn lại để hai vế bằng nhau.', '14.000 − 10.000 − 1.420 = <b>2.580</b>']])}</div>
      ${box('Phần của cổ đông không kiểm soát', bt('Chuyển 20% chênh lệch sang NCI', '2.600 × 20%. Phần còn lại ở 413 thuộc công ty mẹ.', [['Nợ 413 – Chênh lệch quy đổi', 520, 0], ['Có 429 – NCI', 0, 520]]) + '<h4>Nếu là lỗ tỷ giá</h4><p>Ghi ngược chiều: phần NCI ghi Nợ 429, Có các chỉ tiêu vốn chủ; phần mẹ ghi Nợ chỉ tiêu Chênh lệch tỷ giá hối đoái (TT202 Điều 59 khoản 6).</p><h4>Khi thanh lý Hoàng Mai</h4>' + buocTinh([['Lấy chênh lệch lũy kế phần của mẹ', 'Phần NCI không phải xử lý vì NCI đã bị loại khi thoái vốn (Điều 59 khoản 6 điểm c).', '2.600 − 520 = <b>2.080</b>'], ['Chuyển sang KQKD cùng kỳ thanh lý', 'Lãi tỷ giá vào doanh thu tài chính, lỗ tỷ giá vào chi phí tài chính (Điều 59 khoản 5).', 'Nợ 413 / Có 515: <b>2.080</b>']]))}
      ${box('Kiểm tra tỷ giá bình quân', '<ol class="ds-buoc"><li>So tỷ giá từng ngày với bình quân năm, tháng, quý.</li><li>Chênh lệch không vượt biên độ tỷ giá giao ngay của NHNN thì được dùng bình quân (TT202 Điều 58, TT43/2026 sửa, áp dụng từ năm tài chính 2026).</li><li>Vượt biên độ thì dùng tỷ giá thực tế.</li></ol><p>Mức 2% và quy định dùng tỷ giá cuối kỳ khi biên độ trên 20% của bản cũ không còn.</p>' + tienTrungGian())}
      ${box('So với Điều 6 TT99', '<h4>Phạm vi khác nhau</h4><ul><li><b>TT99 Điều 6:</b> dùng khi chính doanh nghiệp chọn đơn vị tiền tệ kế toán khác Đồng Việt Nam.</li><li><b>TT202 Điều 57 đến 59:</b> dùng khi hợp nhất công ty con lập báo cáo bằng đồng tiền khác. Hoàng Mai thuộc ca này.</li></ul><p>TT43/2026 đã sửa Điều 58 và bỏ khoản 3 Điều 57, nên cách chọn tỷ giá nay gần giống TT99.</p>' + table(['Khoản mục', 'TT99 Điều 6', 'TT202 Điều 57 đến 59, TT43/2026 sửa'], [['Tài sản, nợ', 'Tỷ giá mua bán chuyển khoản trung bình cuối kỳ của ngân hàng thường xuyên giao dịch', 'Như TT99: tỷ giá mua bán chuyển khoản trung bình cuối kỳ, hoặc tỷ giá xấp xỉ; áp dụng cả cho LTTM'], ['Vốn góp, thặng dư', 'Tỷ giá thực tế ngày góp vốn', 'Tài sản thuần do mẹ nắm giữ theo tỷ giá ghi sổ tại ngày mua'], ['Chênh lệch đánh giá lại', 'Tỷ giá ngày đánh giá', 'Không nêu riêng; xác định ảnh hưởng theo từng khoản mục vốn'], ['KQKD', 'Tỷ giá thực tế; được dùng bình quân nếu chênh lệch không vượt biên độ giao ngay của NHNN', 'Như TT99'], ['Cổ tức đã trả', 'Không nêu riêng', 'Tỷ giá ngày trả'], ['Chênh lệch quy đổi', 'Chỉ tiêu Chênh lệch tỷ giá hối đoái trong vốn chủ', 'Phần mẹ ở chỉ tiêu Chênh lệch tỷ giá hối đoái, phần NCI ở NCI']]) + '<h4>Lưu ý</h4><ul><li><b>Bộ số rút gọn:</b> Hoàng Mai dùng một tỷ giá 25 cho cả tài sản và nợ.</li><li><b>Chênh lệch trên LTTM chưa phân bổ:</b> tính hết cho công ty mẹ (TT202 Điều 59 khoản 4).</li><li><b>Đổi đơn vị tiền tệ kế toán:</b> chỉ khi hoạt động thay đổi lớn và từ đầu niên độ mới (TT99 Điều 5).</li></ul>' + tyGiaNoiBo())}
      ${calcHtml('fx')}
      ${quiz('a-fx2', 'Tỷ giá mua 25.000, tỷ giá bán 25.100. Đây là tỷ giá chuyển khoản cuối kỳ của ngân hàng thường xuyên giao dịch. Khoản nợ phải trả 2 USD quy đổi thành bao nhiêu VND?', 50100, `
Bước 1. Tính tỷ giá mua bán chuyển khoản trung bình: (25.000 + 25.100) / 2 = 25.050.
Bước 2. Quy đổi khoản nợ: 2 × 25.050 = 50.100.
Quy định cũ dùng tỷ giá bán cho nợ (50.200) đã bị bãi bỏ.
Căn cứ: TT202 Điều 58, TT43/2026 sửa; TT43/2026 Điều 2 khoản 1.`)}
      ${quiz('a-fx', 'Tài sản thuần 200 USD, tỷ giá cuối 25. Vốn 150 USD tỷ giá 20, lãi 50 USD tỷ giá 24. Chênh lệch quy đổi là bao nhiêu?', 800, `
Bước 1. Tài sản thuần theo tỷ giá cuối kỳ: 200 × 25 = 5.000.
Bước 2. Vốn theo tỷ giá lịch sử: 150 × 20 = 3.000.
Bước 3. Lãi năm nay theo tỷ giá bình quân: 50 × 24 = 1.200.
Bước 4. Chênh lệch quy đổi là phần còn lại để cân: 5.000 − 3.000 − 1.200 = 800.
Căn cứ: TT202 Điều 58, 59.`)}` },
  { t: 'Chuẩn hóa số liệu', r: () => `<div class="card"><h2>Thu thập và chuẩn hóa</h2>
      <p>Trước khi cộng ngang, số của đơn vị phải cùng mẫu và cùng chính sách (TT202 Điều 10 khoản 3, 4).</p>
      <h4>Khác mẫu: ánh xạ sang mẫu chung</h4><p>Ngân hàng Khải Hoàn dùng mẫu ngân hàng. Ví dụ dòng chứng khoán sẵn sàng để bán (TT99 Phụ lục II, tài khoản 221, 228):</p><ul><li>Tập đoàn kiểm soát bên được đầu tư: đưa sang 221.</li><li>Không kiểm soát và không có ảnh hưởng đáng kể: đưa sang 228.</li></ul><h4>Các câu phải hỏi trước khi nhận số</h4>
      ${table(['Kiểm tra', 'Câu hỏi'], [['Package với báo cáo', 'Số gửi lên có khớp BCTC đã kiểm toán không?'], ['Biểu vốn với tài sản thuần', 'Có lệch cố định từ năm trước không?'], ['Đơn vị đổi số sau kiểm toán', 'Đã cập nhật bản mới nhất chưa?']])}
      <h4>Khác kỳ kế toán (TT202 Điều 10 khoản 5)</h4><p>Ví dụ: Đại An khóa sổ ngày 31/12, một công ty con khóa sổ ngày 30/9.</p><ol class="ds-buoc"><li>Yêu cầu công ty con lập thêm một bộ báo cáo đến 31/12 cho mục đích hợp nhất.</li><li>Không lập được thì được dùng báo cáo ngày 30/9, vì độ lệch 3 tháng không vượt quá 3 tháng.</li><li>Điều chỉnh các giao dịch, sự kiện quan trọng từ 1/10 đến 31/12, ví dụ một khoản bán hàng lớn cho công ty mẹ. Ghi thêm vào báo cáo của công ty con dùng để hợp nhất: Nợ 131 / Có 511 và Nợ 632 / Có 156. Sau đó loại trừ như giao dịch nội bộ.</li><li>Giữ cùng độ dài kỳ và cùng độ lệch thời điểm qua các kỳ.</li></ol></div>
      ${box('Khác chính sách kế toán', '<ul><li><b>Chính sách của mẹ:</b> đưa chi phí hoạt động vào KQKD ngay.</li><li><b>Chính sách của con:</b> đưa vào 242 rồi phân bổ theo doanh thu.</li></ul><p>Trên hợp nhất đưa về chính sách của mẹ (TT202 Điều 10 khoản 4 điểm a).</p><h4>Hai ví dụ nêu trong TT202</h4><ul><li>Con ở nước ngoài dùng mô hình đánh giá lại TSCĐ, mẹ dùng giá gốc: đưa TSCĐ của con về giá gốc trước khi hợp nhất. Nếu đánh giá tăng thì ghi Nợ 412 / Có 211.</li><li>Mẹ vốn hóa lãi vay của tài sản dở dang, con ghi lãi vay đó vào chi phí: vốn hóa lại trên số của con. Lãi năm nay Nợ 241 / Có 635, lãi các năm trước Nợ 241 / Có 421.</li></ul><p>Cả hai đều ghi ở báo cáo của công ty con dùng để hợp nhất.</p><p><b>Không đưa về được:</b> thuyết minh rõ khoản mục nào theo chính sách khác và chính sách đó là gì (điểm b).</p><h4>Ví dụ trong bài</h4><p><b>Tình huống:</b> cuối năm công ty con còn treo 100 ở 242. Trong đó 60 phát sinh các năm trước, 40 phát sinh năm nay, theo bảng phân bổ 242 của con.</p>' + buocTinh([['Lấy số con đang treo ở 242', 'Theo chính sách của mẹ thì không được treo.', 'Có 242: <b>100</b>'], ['Tách phần của các năm trước', 'Đáng lẽ đã vào chi phí các năm trước.', 'Nợ 421: <b>60</b>'], ['Phần của năm nay', '', 'Nợ 632: 100 − 60 = <b>40</b>']]) +
        bt('Đưa về chính sách mẹ', 'Năm nay vào giá vốn, lũy kế vào 421.', [['Nợ 632 – Giá vốn', 40, 0], ['Nợ 421 – LNCPP', 60, 0], ['Có 242 – Chi phí chờ phân bổ', 0, 100]]))}
      ${quiz('a-pol', 'Phần treo 242 khác chính sách là 500, trong đó năm nay 200. Phải ghi Nợ 421 bao nhiêu trước thuế?', 300, `
Bước 1. Loại hết phần treo do khác chính sách: Có 242: 500.
Bước 2. Phần phát sinh năm nay ghi vào chi phí năm nay: 200.
Bước 3. Phần các năm trước đã nằm trong lợi nhuận các năm trước, ghi Nợ 421: 500 − 200 = 300.
Căn cứ: TT202 Điều 10 khoản 4 điểm a.`)}` },
  { t: 'Khép sổ', r: () => {
      const v = D.bien_dong_von[year];
      return `<div class="card"><h2>Khép sổ và trình bày</h2><p>Sau bút toán, phải chứng minh số cuối: từng dòng vốn chủ phải đi được từ đầu kỳ đến cuối kỳ.</p><p class="tinh">Cuối kỳ = đầu kỳ + lãi − cổ tức</p>${v.LNCPP ? `<p><b>Ví dụ lợi nhuận chưa phân phối năm ${year}:</b></p><p class="tinh">${ngoac(v.LNCPP[0])} + ${ngoac(v.LNCPP[1])} − ${soVN(Math.abs(v.LNCPP[2]))} = <b>${soAm(v.LNCPP[3])}</b></p>` : ''}<p>Số cuối kỳ này phải bằng số trên bảng hợp nhất. Bảng dưới lấy từ bộ data cơ bản năm ${year}.</p>
        ${table(['Biến động vốn', 'Đầu kỳ', 'Lãi', 'Cổ tức', 'Cuối kỳ'], Object.keys(v).map(k => [k, ...v[k]]))}${laySo([year === YEARS[0] ? '<b>Đầu kỳ:</b> vốn góp và 421 của Đại An tại 31/12/2025; NCI là số tại ngày mua ở bài Đầu tư và LTTM.' : `<b>Đầu kỳ:</b> số cuối kỳ năm ${year - 1}.`, '<b>Lãi:</b> lợi nhuận của công ty mẹ và của NCI ở bài Báo cáo hợp nhất.', '<b>Cổ tức:</b> dòng LNCPP là cổ tức Đại An chia cho cổ đông của mình; dòng NCI là phần công ty con chia cho cổ đông ngoài, ở bài Cổ tức nội bộ.', `<b>Hồ sơ:</b> ${wpTag('25100')}.`])}
        <h4>Khép sổ nằm ở đâu trong trình tự hợp nhất (TT202 Điều 11)</h4><ol class="ds-buoc"><li>Cộng các chỉ tiêu của mẹ và các con.</li><li>Loại trừ khoản đầu tư, ghi LTTM hoặc lãi mua rẻ.</li><li>Phân bổ LTTM.</li><li>Tách lợi ích cổ đông không kiểm soát.</li><li>Loại trừ giao dịch nội bộ.</li><li><b>Lập Bảng tổng hợp bút toán điều chỉnh, Bảng tổng hợp các chỉ tiêu hợp nhất và ghi bút toán kết chuyển.</b></li><li><b>Lập báo cáo hợp nhất từ Bảng tổng hợp các chỉ tiêu hợp nhất.</b></li></ol><p>Bài này là bước 6 và 7. Bảng biến động vốn ở trên là cách chứng minh số của bước 7.</p></div>
        ${box('Danh sách kiểm tra', table(['Việc', 'Cách làm'], [['Từng bút toán', 'Tổng Nợ bằng tổng Có, có số hiệu và diễn giải'], ['Bảng tổng hợp bút toán điều chỉnh (BTH01-HN)', 'Lập cho từng chỉ tiêu. Dòng cộng mang sang cột 08, 09 của Bảng tổng hợp các chỉ tiêu hợp nhất (BTH02-HN), mẫu tại Phụ lục II TT43/2026'], ['Bên liên quan', 'Đổi trạng thái giữa năm thì tách giao dịch theo ngày'], ['Thuế', 'Đối chiếu thuế phải nộp với chi phí thuế hiện hành theo đơn vị'], ['Chênh lệch còn lại', 'Lập danh sách, ghi nguyên nhân từng khoản, cộng dồn ảnh hưởng']]) + '<h4>Bút toán kết chuyển (TT202 Điều 33)</h4><p>Bút toán điều chỉnh ghi vào chỉ tiêu KQKD nhưng chưa đi vào lợi nhuận chưa phân phối. Kết chuyển đưa tổng ảnh hưởng đó sang 421. Ví dụ riêng, không lấy từ bộ số mẫu:</p>' + buocTinh([['Cộng các dòng ghi Nợ chỉ tiêu KQKD', 'Loại doanh thu nội bộ 1.000, phân bổ LTTM 40.', '1.000 + 40 = <b>1.040</b>'], ['Cộng các dòng ghi Có chỉ tiêu KQKD', 'Loại giá vốn nội bộ 900.', '<b>900</b>'], ['Xác định chiều', 'Bên Nợ lớn hơn nên lợi nhuận giảm.', '1.040 − 900 = <b>140</b>']]) + bt('Kết chuyển phần lợi nhuận giảm', 'Điều 33 khoản 3.', [['Nợ 421 – LNST chưa phân phối kỳ này', 140, 0], ['Có Lợi nhuận sau thuế TNDN (KQKD)', 0, 140]]) + '<p>Nếu lợi nhuận tăng thì ghi ngược lại (Điều 33 khoản 2).</p>')}
        ${box('Những số phải về 0 sau loại trừ', table(['Trên số hợp nhất', 'Phải bằng', 'Căn cứ'], [['Đầu tư vào công ty con', '0', 'TT202 Điều 14 khoản 1'], ['Vay và cho vay trong tập đoàn', '0', 'TT202 Điều 31'], ['Phải thu, phải trả trong tập đoàn', '0', 'TT202 Điều 32 khoản 1'], ['Doanh thu, chi phí với đơn vị trong tập đoàn', '0', 'TT202 Điều 10 khoản 11']]) + '<p style="margin-top:10px">Còn số dư nghĩa là còn giao dịch chưa loại, phải tìm lại trước khi chốt.</p>')}
        ${(() => { const n = D.bien_dong_von[year].NCI, r2 = x => Math.round(x * 100) / 100; /* v105 (Ngo Ba Hung 2026-12-09): hoi theo nam dang xem */ return quiz('a-end', `Năm ${year}: NCI đầu kỳ ${fmt(n[0])}, lãi ${fmt(n[1])}, cổ tức ${n[2] ? fmt(-n[2]) : '0 (không có cổ tức trả NCI)'}. NCI cuối kỳ là bao nhiêu?`, r2(n[3]), `
Bước 1. Lấy NCI đầu kỳ: ${fmt(n[0])}.
Bước 2. Cộng phần lãi năm của NCI: ${fmt(n[1])}.
Bước 3. Trừ cổ tức trả cho NCI: ${n[2] ? fmt(-n[2]) + ', là tổng các dòng Nợ 429 ở bài Cổ tức nội bộ' : '0, vì năm này không có'}.
Bước 4. Kết quả: ${fmt(n[0])} + ${fmt(n[1])} − ${soVN(n[2] ? -n[2] : 0)} = ${fmt(n[3])} (làm tròn 2 chữ số thập phân).
Căn cứ: TT202 Điều 22.`); })()}`; } },
  { t: 'Thuyết minh và bên liên quan', r: () => `<div class="card"><h2>Thuyết minh và bên liên quan</h2>
      <ul><li><b>Giữa các thành viên tập đoàn:</b> đã bị loại trừ nên BCTC hợp nhất không cần thuyết minh (VAS 26 đoạn 04a, 25).</li><li><b>Với công ty liên kết:</b> ghi theo phương pháp vốn chủ, giao dịch không bị loại, nên vẫn phải trình bày là giao dịch với bên liên quan (VAS 26 đoạn 25).</li></ul>
      <p><b>Thuyết minh hợp nhất lập từ:</b> Báo cáo tình hình tài chính hợp nhất, KQKD hợp nhất, LCTT hợp nhất và tài liệu trong quá trình hợp nhất (TT202 Điều 10 khoản 16), theo mẫu B 09-DN/HN tại Phụ lục I TT43/2026. Mẫu này có mục riêng cho NCI: bảng chi tiết tại từng công ty con trọng yếu gồm vốn góp của NCI, lợi nhuận phân bổ cho NCI, dư nợ, dư có giao dịch nội bộ với NCI.</p>
      <h4>Nội dung phải trình bày (VAS 26 đoạn 22, 23)</h4><ol class="ds-buoc"><li>Bản chất quan hệ.</li><li>Loại giao dịch.</li><li>Giá trị hoặc tỷ lệ giao dịch.</li><li>Số chưa thanh toán.</li><li>Chính sách giá.</li></ol>
      <h4>Các bước lập phần bên liên quan</h4><ol class="ds-buoc"><li>Lập danh sách bên liên quan theo VAS 26 đoạn 03, kể cả quan hệ kiểm soát không có giao dịch (đoạn 20).</li><li>Bỏ giao dịch giữa các đơn vị đã hợp nhất (đoạn 04a, 25).</li><li>Giữ giao dịch với liên doanh, liên kết và các bên liên quan khác.</li><li>Đơn vị đổi trạng thái trong năm thì tách giao dịch theo ngày.</li><li>Trình bày đủ năm nội dung trên cho từng loại giao dịch.</li></ol>
      ${table(['Đối tượng', 'Trên số hợp nhất', 'Thuyết minh bên liên quan'], [['Công ty con', 'Loại trừ', 'Không'], ['Liên doanh, liên kết', 'Giữ nguyên', 'Có'], ['Đổi trạng thái trong năm', 'Tách theo ngày', 'Chỉ phần trong giai đoạn còn là bên liên quan']])}</div>
      ${box('Ai là bên liên quan (VAS 26 đoạn 03, 06)', table(['Thuộc', 'Không thuộc, nếu chỉ có quan hệ thông thường'], [['Công ty mẹ, con, các con cùng tập đoàn', 'Tổ chức, cá nhân cấp vốn'], ['Công ty liên kết', 'Cơ quan nhà nước, đơn vị công cộng, đoàn thể'], ['Cá nhân có ảnh hưởng đáng kể và người thân mật thiết', 'Khách hàng, nhà cung cấp lớn, kể cả khi phụ thuộc kinh tế'], ['Nhân viên quản lý chủ chốt và người thân mật thiết', 'Hai công ty chỉ chung Giám đốc, cần xét ngoại lệ'], ['Doanh nghiệp do các cá nhân trên nắm phần biểu quyết quan trọng', '']]) + '<h4>Điều cần nhớ</h4><ul><li>Quan hệ có kiểm soát phải trình bày dù không có giao dịch (VAS 26 đoạn 20).</li><li>Khi có giao dịch, trình bày đủ năm nội dung ở thẻ đầu bài.</li><li>Ba phương pháp xác định giá: giá so sánh được, giá bán lại, giá vốn cộng lãi (VAS 26 đoạn 12 đến 15).</li><li>Xét bản chất mối quan hệ, không chỉ hình thức pháp lý (VAS 26 đoạn 03).</li></ul>')}
      ${box('Trình bày thêm theo VAS 25 đoạn 28', '<p><b>Luôn có:</b> danh sách công ty con quan trọng với nơi thành lập, tỷ lệ lợi ích, và tỷ lệ biểu quyết nếu khác.</p><p><b>Khi cần:</b></p><ul><li>Lý do không hợp nhất.</li><li>Trường hợp giữ trên 50% mà không kiểm soát.</li><li>Ảnh hưởng của việc mua và bán công ty con tới số báo cáo và số kỳ trước.</li></ul>')}
      ${box('Tách theo ngày', '<p><b>Tình huống:</b> Mỹ Hòa là liên kết đến 28/2 và thành công ty con từ 1/3. Đại An bán cho Mỹ Hòa 1.200 trong năm, trong đó 200 trước ngày đổi trạng thái.</p>' + buocTinh([['Phần đến 28/2', 'Lúc đó Mỹ Hòa là liên kết: giữ nguyên và thuyết minh.', '200'], ['Phần từ 1/3', 'Mỹ Hòa đã là công ty con: loại trừ nội bộ.', '1.200 − 200 = <b>1.000</b>']]) + table(['Doanh thu với Mỹ Hòa', 'Số tiền', 'Xử lý'], [['Đến 28/2', 200, 'Thuyết minh là giao dịch với liên kết'], ['Từ 1/3', 1000, 'Loại trừ nội bộ'], ['Cộng', 1200, '']], true))}
      ${box('Biến động vốn chủ', '<p>Bảng biến động lấy từ bút toán. <b>Tình huống:</b> công ty con chia cổ tức bằng cổ phiếu, phần của công ty mẹ lũy kế là 500 đến đầu năm và thêm 200 trong năm nay. Bút toán chuyển vốn vì vậy là 500 đầu kỳ, 700 cuối kỳ. Dòng 4111:</p>' + buocTinh([['Lấy số điều chỉnh cuối kỳ', '', '700'], ['Lấy số điều chỉnh đầu kỳ', '', '500'], ['Tính phần chênh', 'Chỉ phần này đi vào biến động năm nay.', '700 − 500 = <b>200</b>'], ['Kiểm tra', 'Cộng hai dòng của cùng bút toán phải bằng 0.', '200 + (−200) = 0']]) + table(['Bút toán cổ tức bằng cổ phiếu', 'Cuối kỳ', 'Đầu kỳ', 'Biến động'], [['Nợ 4111', 700, 500, 200], ['Có 4118', -700, -500, -200], ['Kiểm tra', 0, 0, 0]], true))}
      ${box('Việc phải làm', table(['Việc', 'Cách làm'], [['Danh sách bên liên quan', 'Ghi quan hệ và đơn vị trong tập đoàn có giao dịch chính'], ['Nguồn số', 'Ghi rõ từng đơn vị lấy từ báo cáo đã kiểm toán, package hay sổ công nợ'], ['Số dư với bên liên quan', 'Lập theo từng khoản mục, đối chiếu với thuyết minh công nợ'], ['Giá giao dịch', 'Nếu nghi ngờ, chọn mẫu so với giá thị trường']]))}
      ${quiz('a-rp', 'Bán cho công ty 900 trong năm, 300 trước khi nó thành công ty con. Phải loại trừ bao nhiêu?', 600, `
Bước 1. Tách doanh thu theo ngày thành công ty con: 300 trước, phần còn lại sau.
Bước 2. Chỉ loại phần sau ngày đó: 900 − 300 = 600.
Bước 3. Phần 300 giữ nguyên trên số hợp nhất. Nếu lúc ấy là bên liên quan thì thuyết minh.
Căn cứ: TT202 Điều 10 khoản 6.`)}` },
  { g: 'Tổng hợp', t: 'Thay đổi theo TT99', r: () => `<div class="card"><h2>Từ TT200 sang TT99</h2>
      <h4>Văn bản nào dùng cho việc gì</h4>${table(['Văn bản', 'Dùng cho', 'Hiệu lực'], [['TT99/2025', 'Tài khoản, tên và mã báo cáo; thay TT200', 'Năm tài chính bắt đầu từ 01/01/2026'], ['TT202', 'Cách lập BCTC hợp nhất', 'Điều không bị TT43/2026 sửa vẫn còn hiệu lực'], ['TT43/2026', 'Sửa TT202 cho khớp TT99', 'Năm tài chính bắt đầu từ 01/01/2026'], ['TT200', 'Chỉ để đối chiếu khi TT99 dẫn tới', 'Số dư đến 31/12/2025']])}
      <ul style="margin-top:10px"><li><b>Bộ số của các bài</b> là năm 2026 và 2027, nên theo TT99.</li><li><b>Số dư tại ngày mua 31/12/2025</b> lập theo TT200 và được chuyển sang TT99 đầu năm 2026.</li><li><b>Vì sao vẫn dùng TT202:</b> TT99 Điều 16 khoản 3 chỉ quy định BCTC hợp nhất thực hiện theo pháp luật về BCTC hợp nhất, tức TT202 cùng văn bản sửa đổi, thay thế nếu có.</li></ul><h4>Tài khoản thay đổi</h4>
      ${table(['Tài khoản', 'Theo TT99', 'Ảnh hưởng tới bài'], [['242', 'Đổi tên thành Chi phí chờ phân bổ', 'Chuẩn hóa số liệu'], ['241', 'Thêm 2414 Nâng cấp, cải tạo TSCĐ; 2413 đổi tên thành Sửa chữa, bảo dưỡng định kỳ TSCĐ', 'Công trình nội bộ'], ['332', 'Tài khoản mới: phải trả cổ tức, lợi nhuận', 'Cổ tức nội bộ'], ['154, 217, 229, 243, 347, 411, 4118, 413, 421', 'Vẫn có trong danh mục', 'Không đổi mã'], ['429, 279', 'Không phải tài khoản của TT99. Là mã số chỉ tiêu trên Báo cáo tình hình tài chính hợp nhất, chỉ tồn tại trên sổ hợp nhất: LTTM 279, NCI 429 theo TT202 Điều 13, TT43/2026 sửa (mã LTTM cũ là 269). Mẫu B 01-DN của TT99 không có hai mã này, mẫu B 01-DN/HN của TT43 có', 'NCI, Đầu tư và LTTM'], ['311', 'Không có trong danh mục. Bài dùng làm tài khoản ghép cho tiền gửi khách hàng của ngân hàng', 'Ngân hàng'], ['112, 1281', '112 là Tiền gửi không kỳ hạn; gửi có kỳ hạn ghi 1281', 'Ngân hàng'], ['244', 'Tên là Ký quỹ, ký cược; tài sản cầm cố, thế chấp không ghi vào đây', 'Ngân hàng'], ['417', 'Không còn trong danh mục tài khoản. Trên Báo cáo tình hình tài chính, mã số 417 là chỉ tiêu chênh lệch tỷ giá, đừng nhầm với tài khoản', 'Có trong biểu vốn của hồ sơ cũ']])}
      <ul style="margin-top:10px"><li><b>Được sửa tài khoản:</b> TT99 Điều 11 cho phép sửa đổi, bổ sung tên, số hiệu, kết cấu và nội dung tài khoản, với hai điều kiện: không ảnh hưởng chỉ tiêu BCTC và có Quy chế hạch toán kế toán.</li><li><b>Nguồn của bảng:</b> đã đối chiếu danh mục tài khoản tại Phụ lục II và mẫu B 01-DN tại Phụ lục IV của bản scan TT99.</li></ul></div>
      ${box('Đổi mã chỉ tiêu sang mẫu TT99', table(['Chỉ tiêu','Mã cũ','Mẫu TT99','Lưu ý'],[['Đầu tư vào công ty con','251','261','Trên hợp nhất bị loại, vẫn cần khi tổng hợp'],['Đầu tư vào liên doanh, liên kết','252','262','Dòng vốn chủ'],['Đầu tư góp vốn vào đơn vị khác','253','263',''],['Dự phòng đầu tư dài hạn','254','264',''],['Chi phí chờ phân bổ dài hạn (tên cũ: Chi phí trả trước)','261','271','Mã 261 cũ nay là đầu tư công ty con; dễ nhầm nhất'],['Tài sản thuế hoãn lại','262','272','Mã 262 cũ nay là đầu tư liên doanh, liên kết'],['Bất động sản đầu tư','230','240','Mã 230 nay là tài sản sinh học dài hạn'],['Chi phí xây dựng cơ bản dở dang','242','252',''],['Thuế và khoản phải nộp Nhà nước ngắn hạn','313','314','Mã 313 nay là phải trả cổ tức, lợi nhuận'],['Doanh thu chưa thực hiện ngắn hạn','318','319','BCTC riêng gọi là Doanh thu chờ phân bổ; BCTC hợp nhất vẫn gọi là Doanh thu chưa thực hiện (TT43/2026 Điều 2 khoản 11)'],['Phải trả ngắn hạn khác','319','320','Cổ tức phải trả tách sang 313'],['Vay và nợ thuê tài chính ngắn hạn','320','321',''],['Quỹ khen thưởng, phúc lợi','322','323','Mã 322 nay là dự phòng phải trả ngắn hạn'],['Thuế hoãn lại phải trả','341','342','Mã 341 nay là cổ phiếu ưu đãi'],['Cổ phiếu quỹ, cổ phiếu mua lại','415','415','Không đổi'],['Chênh lệch tỷ giá hối đoái','417','417','Không đổi'],['Lợi nhuận sau thuế chưa phân phối','421','420','Mã 421 không còn trong mẫu'],['Lợi thế thương mại','269','279','Mẫu B 01-DN không có; mẫu hợp nhất B 01-DN/HN của TT43/2026 đặt mã 279, dòng cuối nhóm Tài sản dài hạn khác (270)'],['Lợi ích cổ đông không kiểm soát','429','429','Mẫu B 01-DN không có; mẫu B 01-DN/HN của TT43/2026 giữ mã 429, dòng cuối phần vốn chủ, ngay sau 420'],['Phần lãi hoặc lỗ trong liên doanh, liên kết (KQKD)','24','27','Mã 24 nay là Chi phí đi vay']])+'<h4>Nguồn của bảng</h4><ul><li><b>Cột mã cũ:</b> phần hướng dẫn lập Bảng cân đối của TT200. Mã 269, 429 lấy từ TT202, vì TT200 không có.</li><li><b>Cột mẫu TT99:</b> mẫu B 01-DN tại Phụ lục IV. Riêng LTTM và NCI lấy theo mẫu hợp nhất tại Phụ lục I TT43/2026 (279, 429), vì mẫu riêng không có.</li></ul><h4>KQKD hợp nhất có thêm</h4><ul><li>Mã 27: phần lãi, lỗ trong liên doanh, liên kết.</li><li>Mã 61: lợi nhuận của công ty mẹ.</li><li>Mã 62: lợi nhuận của cổ đông không kiểm soát.</li></ul><h4>Số thứ tự và mã số</h4><p>Dòng không có số được bỏ và đánh lại số thứ tự, nên số thứ tự giữa các bộ báo cáo có thể khác nhau, mã số thì giữ nguyên.</p><p>Đây là bảng tự lập để học, không phải hướng dẫn chính thức.</p>')}
      ${box('Tên và mẫu báo cáo', table(['Việc', 'TT99'], [['Tên báo cáo', 'Báo cáo tình hình tài chính thay cho Bảng cân đối kế toán, mẫu B 01-DN'], ['Bộ báo cáo năm', 'B 01, B 02, B 03, B 09-DN; không hoạt động liên tục dùng mẫu DNKLT'], ['Giữa niên độ', 'Dạng đầy đủ mẫu a, dạng tóm lược mẫu b; hợp nhất giữa niên độ theo pháp luật về hợp nhất'], ['Mã số mẫu mới', 'B 01-DN đánh lại mã, ví dụ đầu tư vào công ty con 261, cổ phiếu mua lại 415, chênh lệch tỷ giá 417, lợi nhuận chưa phân phối 420. Mẫu hợp nhất mang đuôi DN/HN tại Phụ lục I TT43/2026 (B 01, B 02, B 03, B 09-DN/HN), dùng cùng bộ mã này'], ['Mã số', 'Chỉ tiêu không có số liệu được bỏ và đánh lại số thứ tự, không được đánh lại mã số'], ['Thêm chỉ tiêu', 'Được thêm, phải thuyết minh và có Quy chế']]) + '<p style="margin-top:10px">Các bài dùng tên Báo cáo tình hình tài chính hợp nhất theo TT99.</p><h4>TT43/2026 đổi gì trong TT202</h4>' + table(['Việc', 'TT202 cũ', 'TT43/2026', 'Bài liên quan'], [['Mã LTTM; phần lãi liên kết', '269; 24', '279; 27', 'Báo cáo hợp nhất'], ['Công khai BCTC năm; nộp BCTC giữa niên độ', '120 ngày; 45 ngày', 'Theo Luật Kế toán và pháp luật chuyên ngành', 'Phạm vi và tỷ lệ'], ['Con đã trích quỹ khen thưởng, phúc lợi', 'Nợ NCI, Có 353', 'Nợ NCI, Có 421', 'Vốn công ty con biến động'], ['Bảo hành công trình do đơn vị trong tập đoàn làm', 'Có giá vốn', 'Có chi phí bán hàng', 'Hàng thành TSCĐ, góp vốn, dự phòng hàng'], ['Tỷ giá chuyển đổi tài sản, nợ', 'Mua cho tài sản, bán cho nợ', 'Trung bình mua bán chuyển khoản', 'Chuyển đổi ngoại tệ'], ['Chênh lệch tỷ giá trên khoản mục tiền tệ nội bộ', 'Loại hoàn toàn', 'Không loại phần thuộc VAS 10 đoạn 28', 'Chuyển đổi ngoại tệ'], ['Trả nợ thay liên kết', 'Ghi chi phí phải trả', 'Theo thỏa thuận: chi phí hoặc phải thu', 'Công ty liên kết']]))}
      ${box('Năm đầu áp dụng: chuyển số dư', '<ol class="ds-buoc"><li><b>Đơn vị chuyển số dư</b> sang tài khoản mới tại ngày 01/01/2026 (TT99 Điều 29).</li><li><b>Thu bảng chuyển đổi</b> của từng đơn vị: số dư nào đi từ tài khoản nào sang tài khoản nào.</li><li><b>Đổi mã trong bút toán cuốn chiếu</b> từ năm trước (loại trừ đầu tư, lãi chưa thực hiện, công nợ nội bộ còn dư), nếu không sẽ không khớp với sổ đơn vị.</li><li><b>Số tiền giữ nguyên</b>, chỉ đổi mã.</li></ol>' + table(['Chuyển từ', 'Sang', 'Nội dung'], [['338', '332', 'Phải trả cổ tức, lợi nhuận'], ['2413', '2414', 'Nâng cấp, cải tạo TSCĐ chưa hoàn thành'], ['441, 466', '4118', 'Nguồn vốn XDCB, nguồn kinh phí đã hình thành TSCĐ']]) + bt('Loại cổ tức nội bộ từ năm 2026', 'Bảo Tín còn phải trả Đại An cổ tức 50. Năm 2025 ghi Nợ 338; năm 2026 số dư đã sang 332 nên bút toán đổi mã, số tiền không đổi.', [['Nợ 332 – Phải trả cổ tức, lợi nhuận', 50, 0], ['Có 138 – Phải thu khác', 0, 50]]))}
      ${box('Thay đổi chính sách và chuyển tiếp', table(['Trường hợp', 'Cách làm'], [['Áp dụng lần đầu, có hướng dẫn chuyển đổi', 'Theo hướng dẫn đó: hồi tố, hồi tố đơn giản hoặc phi hồi tố'], ['Áp dụng lần đầu, không quy định hồi tố', 'Phi hồi tố'], ['Tự nguyện đổi chính sách', 'Hồi tố'], ['Trái phiếu mua có chiết khấu, phụ trội còn hạn', 'Chọn hồi tố hoặc hồi tố đơn giản'], ['Chênh lệch tỷ giá khi đổi đơn vị tiền tệ còn ở 412', 'Kết chuyển sang 4211 và thuyết minh'], ['Đang trích trước sửa chữa lớn TSCĐ chưa thực hiện', 'Không trích tiếp']]) + '<p style="margin-top:10px"><b>Hồi tố đơn giản</b> là không trình bày lại số so sánh, chỉ tính ảnh hưởng lũy kế tại ngày đầu kỳ áp dụng.</p><p>Luyện đổi mã ở sheet <strong>Nam dau TT99</strong> của <a href="Luyen-tap-hop-nhat_V13.xlsx" download>file Excel</a>.</p>')}
      ${quiz('a-t99', 'Số dư 338 của Bảo Tín đầu năm 2026 gồm cổ tức phải trả 50 và phải trả khác 30. Phải chuyển sang 332 bao nhiêu?', 50, `
Bước 1. Tách số dư 338: cổ tức phải trả 50, phải trả khác 30.
Bước 2. Chuyển cổ tức 50 sang 332, tài khoản TT99 mở riêng cho cổ tức, lợi nhuận phải trả.
Bước 3. Phải trả khác 30 vẫn để ở 338.
Căn cứ: TT99 Phụ lục II, TK 332.`)}` },
  { t: 'Hợp nhất mở rộng', r: () => `<div class="card"><h2>Hợp nhất mở rộng</h2>
      <h4>Các cột của bảng</h4><ul><li><b>Bốn cột đầu:</b> phiên bản thu nhỏ của Đại An, Bảo Tín, Cát Tường, Đông Hải.</li><li><b>Cột Giao dịch mới:</b> các khoản đầu tư và giao dịch bốn đơn vị đó phát sinh thêm với đơn vị mới.</li><li><b>Cột riêng:</b> Khải Hoàn, Trường Sơn, Hoàng Mai, Liên Minh, Kiến An và Quang Minh.</li><li><b>Chỉ có bút toán, không có cột:</b> Hoa Sen đã dừng hợp nhất, Mỹ Hòa là liên kết.</li></ul>
      <h4>Những chỗ đã giản lược</h4><ul><li><b>Liên Minh:</b> coi như mua đầu năm với tài sản thuần 1.000.</li><li><b>Kiến An:</b> coi như mua đầu năm và không có lãi trong năm.</li><li><b>Quang Minh:</b> coi như Cát Tường giữ 80%, Bảo Tín giữ 20% ghi theo vốn chủ.</li><li><b>Tòa nhà cho thuê:</b> chỉ đưa báo cáo tình hình tài chính.</li></ul><h4>Bút toán đi theo trình tự TT202 Điều 11</h4>${table(['Bước', 'Bút toán', 'Học lại ở bài'], [['Cộng ngang', 'Các cột đơn vị', 'Cộng ngang'], ['Phần cơ bản đã gộp sẵn', 'X0', 'Bài 3 đến bài 11'], ['Loại trừ đầu tư, LTTM', 'X1, X2, X3, X13, X22, X23, X24, X28', 'Đầu tư và LTTM; Bảng tách chênh lệch đầu tư; Mua rẻ và mua nhiều lần'], ['Tách NCI', 'X3, X5, X14, X15, X16, X19, X25, X29', 'Cổ đông không kiểm soát; Tính tỷ lệ và phân loại lại; Vốn công ty con biến động'], ['Chuyển đổi ngoại tệ', 'X4', 'Chuyển đổi ngoại tệ'], ['Giao dịch nội bộ', 'X6 đến X12, X30 đến X32', 'Ngân hàng thành viên; Công trình và tài sản nội bộ; Dự phòng nội bộ'], ['Liên kết theo vốn chủ', 'X17 đến X21, X26', 'Công ty liên kết; Make up và Revert; Đổi trạng thái'], ['Phân loại lại', 'X27, X33', 'Make up và Revert']])}<p style="margin-top:10px"><b>Dòng kiểm tra</b> ở cuối bảng ghi số đúng của từng khoản sau khi bật hết, ví dụ đầu tư vào công ty con còn lại phải bằng 0. Dòng nào lệch là còn thiếu bút toán thuộc nhóm tương ứng ở bảng trên.</p><h4>Cách luyện</h4><ol class="ds-buoc"><li>Bấm Tắt hết: bảng chỉ còn cộng ngang, các dòng kiểm tra báo lệch.</li><li>Bật lần lượt từng nhóm theo bảng trên, xem dòng kiểm tra nào về đúng số.</li><li>Với mỗi bút toán, tự viết trước rồi mới bật để so.</li><li>Bật hết: mọi dòng kiểm tra phải khớp.</li><li>Làm tay cùng bộ số bằng <a href="Luyen-tap-hop-nhat_V13.xlsx" download>file Excel luyện tập</a>.</li></ol>
      <button class="btn ghost" data-xall="off">Tắt hết</button><button class="btn ghost" data-xall="on">Bật hết</button>
      <details class="chon" ${chonMo ? 'open' : ''}><summary>Chọn từng bút toán (${XT.en.length})</summary><div class="toggles">${XT.en.map(e => `<label><input type="checkbox" data-x="${e.id}" ${xoff.has(e.id) ? '' : 'checked'}> <span>${e.id}. ${e.t}</span></label>`).join('')}</div></details>
      <div id="xsheet">${xSheet()}</div></div>
      ${xNciBang()}
      ${quiz('a-x1', 'Sau khi bật hết, NCI trên báo cáo tình hình tài chính là bao nhiêu?', 4673, `
Bước 1. Lấy NCI từng phần ở bảng NCI theo từng tình huống ngay trên câu hỏi:
• Phần cơ bản: 2.450
• Hoàng Mai: 120
• Liên Minh: 375
• Mỹ Hòa: 18
• Kiến An: 1.650
• Quang Minh: 60
Bước 2. Cộng lại: 2.450 + 120 + 375 + 18 + 1.650 + 60 = 4.673.`)}
      ${quiz('a-x2', 'Sau khi bật hết, XDCB dở dang là bao nhiêu?', 900, `
Bước 1. Đại An ghi XDCB theo giá nhà thầu: 1.000.
Bước 2. Loại lãi nội bộ của nhà thầu Trường Sơn: 100.
Bước 3. XDCB dở dang trên hợp nhất: 1.000 − 100 = 900.
Căn cứ: TT202 Điều 28.`)}` },
  { t: 'Từ cộng ngang đến hợp nhất', r: () => `<div class="card"><h2>Bài tổng hợp: đi hết một vòng</h2>
      <p>Thuế suất 20%. Lãi trong bảng dưới đều sau thuế. Hãy tự tính trước khi xem bảng cuối bài.</p>${table(['Đơn vị', 'Đại An nắm', 'Lãi sau thuế'], [['Đại An', 'Công ty mẹ', 500], ['Bảo Tín', '100%', 200], ['Cát Tường', '70%', 300]])}
      <h4>Cách làm</h4><ol class="ds-buoc"><li>Cộng ngang lãi ba đơn vị.</li><li>Với từng sự kiện, hỏi: tập đoàn có thật sự lãi hay lỗ khoản này không?</li><li>Khoản nào có thuế hoãn lại thì lấy số sau thuế.</li><li>Cộng trừ để ra lợi nhuận hợp nhất, rồi tách phần NCI.</li></ol><h4>Các sự kiện</h4>
      ${table(['Sự kiện trong năm', 'Số liệu'], [['Cát Tường chia cổ tức, Đại An nhận phần 70%', 100], ['Cát Tường bán hàng cho Đại An, lãi còn trong tồn kho cuối năm', 50], ['Bảo Tín bán hàng cho Đại An năm trước, năm nay đã bán ra ngoài, lãi', 25], ['Đại An trích dự phòng cho khoản phải thu Cát Tường; khi hợp nhất phải hoàn lại khoản trích này', 100], ['Phân bổ LTTM năm nay', 30], ['Phần lãi từ công ty liên kết', 45]])}</div>
      ${quiz('a-cap1', 'Lợi nhuận sau thuế hợp nhất là bao nhiêu?', 1005, `
Bước 1. Cộng ngang: 500 + 200 + 300 = 1.000.
Bước 2. Trừ cổ tức nội bộ: 100 × 70% = 70. Còn 930.
Bước 3. Trừ lãi còn trong tồn kho, sau thuế: 50 − 10 = 40. Còn 890.
Bước 4. Cộng lãi năm trước nay đã bán ra ngoài, sau thuế: 25 − 5 = 20. Được 910.
Bước 5. Cộng hoàn dự phòng nội bộ, sau thuế: 100 − 20 = 80. Được 990.
Bước 6. Trừ phân bổ LTTM: 30. Còn 960.
Bước 7. Cộng phần lãi liên kết: 45. Kết quả 1.005.
Căn cứ: TT202 Điều 20, 26, 30, 35, 62.`)}
      ${quiz('a-cap2', 'Phần của cổ đông không kiểm soát là bao nhiêu?', 78, `
Bước 1. Xác định công ty có NCI: chỉ Cát Tường (30%). Bảo Tín 100% nên không có.
Bước 2. Cát Tường là bên bán hàng còn lãi trong kho Đại An, nên trừ lãi chưa thực hiện sau thuế: 300 − 40 = 260.
Bước 3. Phần NCI: 30% × 260 = 78.
Cổ tức nội bộ không làm đổi lãi của Cát Tường, chỉ là thu nhập của Đại An.
Căn cứ: TT202 Điều 22, Điều 26 khoản 1.`)}
      ${quiz('a-cap3', 'Phần của công ty mẹ là bao nhiêu?', 927, `
Bước 1. Lấy lợi nhuận sau thuế hợp nhất: 1.005.
Bước 2. Trừ phần NCI: 1.005 − 78 = 927.`)}
      ${box('Bảng đi từ cộng ngang', table(['Bước', 'Ảnh hưởng', 'Vì sao'], [['Cộng ngang', 1000, '500 + 200 + 300'], ['Cổ tức nội bộ', -70, 'Thu nhập của Đại An, không phải lãi mới'], ['Lãi trong tồn kho cuối năm', -40, '50 trừ thuế 10'], ['Lãi năm trước đã thực hiện', 20, '25 trừ thuế 5'], ['Hoàn dự phòng nội bộ', 80, '100 trừ thuế 20'], ['Phân bổ LTTM', -30, 'Không có ảnh hưởng thuế trong bài này'], ['Phần lãi liên kết', 45, 'Theo vốn chủ'], ['Lợi nhuận hợp nhất', 1005, '']], true) + '<h4>Còn 30 cổ tức trả cho cổ đông không kiểm soát</h4><p class="tinh">100 × 30% = 30</p><ul><li>Không ảnh hưởng lợi nhuận hợp nhất.</li><li>Làm giảm NCI trên báo cáo tình hình tài chính.</li></ul><h4>Bút toán cho từng sự kiện</h4>' + GO('đơn vị đang ghi khoản đó. LTTM, NCI và thuế hoãn lại chỉ có trên hợp nhất.') + table(['Sự kiện', 'Bút toán', 'Căn cứ'], [['Cổ tức Đại An nhận', 'Nợ 515 / Có 421: 70', 'TT202 Điều 30'], ['Cổ tức trả cổ đông không kiểm soát', 'Nợ 429 / Có 421: 30', 'TT202 Điều 30'], ['Lãi còn trong tồn kho cuối năm', 'Nợ 632 / Có 156: 50; Nợ 243 / Có 821: 10', 'TT202 Điều 26'], ['Lãi năm trước nay đã bán ra ngoài', 'Nợ 421 / Có 632: 25; Nợ 821 / Có 421: 5', 'TT202 Điều 26'], ['Hoàn dự phòng phải thu nội bộ', 'Nợ 2293 / Có 642: 100; Nợ 821 / Có 347: 20', 'TT202 Điều 35 khoản 1'], ['Phân bổ LTTM', 'Nợ 642 / Có 279: 30', 'TT202 Điều 20'], ['Phần lãi liên kết', 'Nợ 222 / Có Phần lãi trong liên kết: 45', 'TT202 Điều 62'], ['Phần NCI trong lãi Cát Tường', 'Nợ LNST của cổ đông không kiểm soát / Có 429: 78', 'TT202 Điều 22'], ['Kết chuyển', 'Tổng ảnh hưởng tới KQKD sang 421', 'TT202 Điều 33']]) + '<p style="margin-top:10px">Lãi năm trước ghi qua 421 vì sổ đơn vị năm nay không có bút toán hợp nhất năm trước, phải ghi lại từ đầu kỳ.</p>')}` },
  { t: 'Bắt lỗi bảng hợp nhất', r: () => {
      const NN = ['Quên mang sang qua 421', 'Ghi nhầm đối tượng công nợ', 'Chưa xử lý cổ tức bằng cổ phiếu', 'Chưa loại dự phòng phải thu nội bộ', 'Chưa Revert vốn chủ của đơn vị', 'Tài sản ghi trùng khi điều chuyển dự án', 'Dùng sai tỷ lệ tại ngày được nhận cổ tức'];
      const LOI = [['Năm nay bảng lệch đúng bằng lãi chưa thực hiện đã ghi năm trước', 0], ['Tổng phải thu và phải trả nội bộ khớp, nhưng hai cặp lệch trái dấu cùng số', 1], ['Sau loại trừ vẫn còn vốn góp của công ty con đúng bằng phần cổ phiếu chia cho mẹ', 2], ['Công nợ nội bộ đã loại hết nhưng dự phòng phải thu vẫn còn phần trích cho đơn vị trong tập đoàn', 3], ['Khoản đầu tư là con trên tập đoàn từ đầu năm nhưng vẫn còn lãi liên kết', 4], ['XDCB và phải trả khác cùng cao hơn thực tế một số bằng nhau', 5], ['NCI cuối kỳ lệch biến động, phần lệch nằm ở khoản cổ tức khi tỷ lệ vừa đổi trong năm', 6]];
      return `<div class="card classify"><h2>Nhìn triệu chứng, đoán nguyên nhân</h2>
        <p>Chọn nguyên nhân cho từng dòng.</p>
        ${table(['Triệu chứng', 'Nguyên nhân', ''], LOI.map(([m, a], i) => [`<span style="white-space:normal;display:block;min-width:220px">${m}</span>`, `<select data-pick="${i}" data-pa="${a}" aria-label="Nguyên nhân dòng ${i + 1}">${['Chọn', ...NN].map((o, k) => `<option value="${k - 1}" ${(pickAns[kN(i)] ?? -1) === k - 1 ? 'selected' : ''}>${o}</option>`).join('')}</select>`, `<span id="pick-${i}">${pickAns[kN(i)] === undefined || pickAns[kN(i)] < 0 ? '' : pickAns[kN(i)] === a ? '✓' : '✗'}</span>`]))}</div>
        ${box('Thứ tự dò', table(['Bước', 'Câu hỏi'], [['1', 'Số lệch có bằng đúng một bút toán năm trước không?'], ['2', 'Lệch ở cột đơn vị hay cột bút toán?'], ['3', 'Từng bút toán có cân không?'], ['4', 'Số đơn vị có khớp bản báo cáo mới nhất không?'], ['5', 'Có dòng kiểm tra nào đang ra False không?']]) + '<details class="chon" style="margin-top:12px"><summary>Giải thích từng triệu chứng (mở sau khi đã chọn)</summary>' + table(['Triệu chứng', 'Vì sao', 'Cách sửa', 'Học lại'], [['Lệch đúng bằng lãi chưa thực hiện năm trước', 'Bút toán hợp nhất chỉ nằm trên sổ hợp nhất. Sang năm sau sổ đơn vị không có nên phải ghi lại.', 'Trên bảng hợp nhất, ghi lại qua 421. Hàng đã bán: Nợ 421 / Có 632. Hàng còn tồn: Nợ 421 / Có 156', 'Hàng tồn kho nội bộ'], ['Tổng khớp, hai cặp lệch trái dấu', 'Một bên ghi công nợ cho nhầm đơn vị: tổng vẫn đúng nhưng từng cặp sai.', 'Đơn vị ghi nhầm sửa đối tượng công nợ trên sổ riêng của mình, rồi mới loại trên bảng hợp nhất', 'Ma trận công nợ'], ['Còn vốn góp của con bằng phần cổ phiếu chia cho mẹ', 'Con tăng vốn từ lợi nhuận sau ngày mua, mẹ không ghi tăng đầu tư nên phần vốn tăng không có gì để loại.', 'Trên bảng hợp nhất, chuyển phần mẹ được hưởng: Nợ 4111 / Có 4118 (TT202 Điều 14 khoản 4)', 'Bảng tách chênh lệch đầu tư'], ['Còn dự phòng phải thu nội bộ', 'Công nợ đã loại nhưng dự phòng đi kèm chưa loại.', 'Trên bảng hợp nhất: Nợ 2293 / Có 642; thuế Nợ 821 / Có 347 (TT202 Điều 34, 35)', 'Dự phòng nội bộ'], ['Là con trên tập đoàn nhưng còn lãi liên kết', 'Đơn vị trung gian ghi theo vốn chủ, lên tập đoàn đã hợp nhất toàn bộ nên bị tính hai lần. Nếu là liên kết mới thành con do mua thêm trong năm thì phần lãi trước ngày kiểm soát là đúng, giữ lại.', 'Trên bảng hợp nhất, đảo phần vốn chủ đơn vị đã ghi (Có 222), rồi chuyển giá gốc: Nợ 221 / Có 222', 'Make up và Revert'], ['XDCB và phải trả khác cùng cao một số', 'Dự án điều chuyển giữa hai đơn vị được ghi ở cả bên chuyển và bên nhận.', 'Bên chuyển bỏ phần đã giao đi trên sổ riêng của mình: Nợ 338 / Có 241', 'Công trình và tài sản nội bộ'], ['NCI lệch ở khoản cổ tức khi tỷ lệ vừa đổi', 'Cổ tức chia theo tỷ lệ tại ngày được nhận, không theo tỷ lệ cuối năm.', 'Trên bảng hợp nhất, sửa số trong bút toán loại cổ tức: Nợ 515 (phần mẹ), Nợ 429 (phần NCI) / Có 421', 'Đổi trạng thái']]) + '</details>')}`; } },
];
ADV.forEach(l => LESSONS.push(l));

// V6: ngan hang thanh vien trong bo so co ban (WP 24400.T03)
function bankCard() {
  const nh = D.ngan_hang, g = nh.tien_gui[year], v = nh.cho_vay[year], b = short(nh.dv);
  return `<div class="card"><h2>Tiền gửi và cho vay tại ngân hàng thành viên</h2>
    <p>${b} là ngân hàng con của tập đoàn. Sổ ngân hàng ngược với sổ của đơn vị gửi tiền, vay tiền:</p>${table(['Nội dung', 'Ngân hàng ghi', 'Đơn vị ghi', 'Bút toán loại'], [['Tiền gửi', 'Nợ phải trả', 'Tài sản', 'E18'], ['Khoản vay', 'Tài sản', 'Nợ phải trả', 'E19'], ['Lãi tiền gửi', 'Giá vốn', 'Doanh thu tài chính', 'E20'], ['Lãi cho vay', 'Doanh thu', 'Chi phí tài chính', 'E21']])}<p style="margin-top:10px">Khi khách hàng là đơn vị trong tập đoàn, các số này là nội bộ và phải loại trừ như công nợ nội bộ.</p>
    ${table(['Đối chiếu ' + year + ' (WP 24400.T03)', 'Bên đơn vị ghi', b + ' ghi', 'Chênh lệch'], [
      [short(g.ben_gui) + ' gửi tiền không kỳ hạn', g.so_du, g.so_du, 0], [short(v.ben_vay) + ' vay ' + b, v.so_du, v.so_du, 0],
      ['Lãi tiền gửi trong năm', g.lai, g.lai, 0], ['Lãi cho vay trong năm', v.lai, v.lai, 0]])}
    <p style="margin-top:10px"><b>Lãi tính từ đâu:</b> lấy số lãi hai bên đã ghi sổ. Kiểm tra bằng lãi suất của bộ số mẫu: tiền gửi ${pcVN(g.lai / g.so_du)} × ${soVN(g.so_du)} = ${soVN(g.lai)}; cho vay ${pcVN(v.lai / v.so_du)} × ${soVN(v.so_du)} = ${soVN(v.lai)}.</p>
    ${(() => { const tb = D.tb[year], dv = [g.ben_gui, nh.dv, v.ben_vay].filter((e, i, x) => x.indexOf(e) === i), tk = [['1121TV', 'Tiền gửi tại ngân hàng thành viên'], ['311TG', 'Tiền gửi của khách hàng (ngân hàng ghi)'], ['1283KH', 'Cho vay khách hàng (ngân hàng ghi)'], ['341TV', 'Vay ngân hàng thành viên']]; // v97: so truoc hop nhat de doi chieu cau hoi
      return `<h3 style="margin-top:14px">Số liệu trước hợp nhất năm ${year} (sổ từng đơn vị)</h3><p>Nợ phải trả ghi số dương. Đây là số nguồn để đối chiếu và làm câu hỏi bên dưới.</p>` + table(['Tài khoản', ...dv.map(short), 'Cộng ngang'], tk.map(([m, ten]) => { const x = dv.map(e => Math.abs(tb[e][m] || 0)); return [m + ' – ' + ten, ...x, x.reduce((t, y) => t + y, 0)]; })); })()}
    ${box('Cách làm theo hồ sơ làm việc', '<ol><li>Đối chiếu từng đơn vị: số ngân hàng ghi (tiền gửi khách hàng, cho vay khách hàng) với số đơn vị ghi (tiền gửi, khoản vay). Lệch thì tìm nguyên nhân trước.</li><li>Bù trừ tiền gửi nội bộ với tiền gửi của khách hàng (E18).</li><li>Bù trừ khoản cho vay với khoản vay (E19).</li><li>Loại thu nhập và chi phí lãi (E20, E21).</li><li>Loại lãi đã tính nhưng chưa trả, đang nằm trong phải thu, phải trả (TT202 Điều 31 khoản 4).</li><li>Tiền gửi không kỳ hạn hoặc kỳ hạn từ 3 tháng trở xuống là tiền và tương đương tiền (' + wpTag('23100') + '); dài hơn là đầu tư nắm giữ đến ngày đáo hạn (VAS 24 đoạn 04).</li></ol><p>Hồ sơ mẫu: ' + wpTag('24400.T03') + '</p>')}
    ${quiz('q-bank', 'Năm ' + year + ': tiền gửi của khách hàng trên sổ ' + b + ' là ' + fmt(-D.tb[year][nh.dv]['311TG']) + '. Trên hợp nhất còn bao nhiêu?', so6(-D.tb[year][nh.dv]['311TG'] - g.so_du), '\nBước 1. Lấy tiền gửi của khách hàng trên sổ ' + b + ': ' + fmt(-D.tb[year][nh.dv]['311TG']) + '.\nBước 2. Tìm phần của đơn vị trong tập đoàn: ' + short(g.ben_gui) + ' gửi ' + fmt(g.so_du) + '. Phần này loại với tiền gửi ngân hàng bên gửi.\nBước 3. Còn lại của khách hàng ngoài tập đoàn: ' + fmt(-D.tb[year][nh.dv]['311TG']) + ' − ' + fmt(g.so_du) + ' = ' + fmt(-D.tb[year][nh.dv]['311TG'] - g.so_du) + '.')}
    ${entriesCard(['E18', 'E19', 'E20', 'E21'])}</div>`;
}
function chonBt() {
  const o = l => `<div class="toggles">${l.map(e => `<label><input type="checkbox" data-e="${e.id}" ${off.has(year + e.id) ? '' : 'checked'}> <span>${e.id}. ${e.tieu_de}</span></label>`).join('')}</div>`;
  const ms = entries().filter(tuNamTruoc);
  return ms.length ? `<h4>Bút toán năm ${year - 1} mang sang</h4>${o(ms)}<h4>Bút toán của năm ${year}</h4>${o(entries().filter(e => !tuNamTruoc(e)))}` : o(entries());
}
function renderSheet() {
  const el = document.getElementById('wsheet');
  if (!el) return;
  const tb = D.tb[year];
  const on = entries().filter(e => !off.has(year + e.id));
  let tot = 0;
  const left = [];
  const sum = { BS: 0, PL: 0 }, sumGoc = { BS: 0, PL: 0 }; // v75 (Ngo Ba Hung 2026-12-04): tach bang BS va PL
  const rows = nhom => D.tai_khoan.filter(a => a.nhom === nhom).map(a => {
    const base = CONSOL.reduce((s, e) => s + tb[e][a.ma], 0);
    let dr = 0, cr = 0;
    on.forEach(e => e.dong.forEach(l => { if (l.tk === a.ma) { dr += l.no; cr += l.co; } }));
    const v = base + dr - cr;
    tot += v; sum[nhom] += v; sumGoc[nhom] += base; // v105 (Ngo Ba Hung 2026-12-09): o cong cot cong ngang hien so that, khong de –
    if (['138', '338', '1283NB', '341NB', '1121TV', '341TV', '221'].includes(a.ma) && Math.abs(v) > 1e-6) left.push(a.ten);
    if (!base && !dr && !cr) return '';
    return `<tr><td class="l">${a.ma} – ${a.ten}</td><td>${fmt(base)}</td><td${dr ? ' class="adj"' : ''}>${fmt(dr)}</td><td${cr ? ' class="adj"' : ''}>${fmt(cr)}</td><td>${fmt(v)}</td></tr>`; // v46 (Ngo Ba Hung): to vang o so bi dieu chinh, khong to ca dong
  }).join('');
  const rBS = rows('BS'), rPL = rows('PL');
  const bang = (tieu, r, cong) => `<h3>${tieu}</h3><div class="scroll"><table><thead><tr><th class="l">Tài khoản</th><th>Preliminary<br><small>cộng ngang</small></th><th>AJE Nợ</th><th>AJE Có</th><th>Final<br><small>hợp nhất</small></th></tr></thead>
    <tbody>${r}<tr class="total"><td class="l">${cong}</td><td>${fmt(sumGoc[tieu.slice(0, 2)])}</td><td></td><td></td><td>${fmt(sum[tieu.slice(0, 2)])}</td></tr></tbody></table></div>`;
  el.innerHTML = `<div class="status ${left.length ? 'warn' : 'ok'}" role="status">${left.length ? 'Còn số dư nội bộ chưa loại trừ: ' + left.join(', ') + '.' : 'Không còn số dư đầu tư và nội bộ.'}</div>
    ${UNIT('triệu VND')}${bang('BS – Báo cáo tình hình tài chính', rBS, 'Cộng BS (dương = lãi kỳ này chưa kết chuyển)')}${bang('PL – Kết quả kinh doanh', rPL, 'Cộng PL (âm là lãi)')}
    <div class="status ${Math.abs(tot) < 1e-6 ? 'ok' : 'warn'}">Cộng BS + Cộng PL = ${fmt(tot)} (phải bằng 0).</div>`;
}
// V23: to mau dong No, Co trong but toan
function markEntries() {
  document.querySelectorAll('#main td:first-child').forEach(td => {
    const t = td.textContent.trim();
    // v46 (Ngo Ba Hung): chi dong but toan (No/Co + so hieu tai khoan), khong bat cau chu thuong bat dau bang "Co"
    if (/^Nợ\s+[0-9A-Z]/.test(t)) td.parentElement.classList.add('dr');
    else if (/^Có\s+[0-9A-Z]/.test(t)) td.parentElement.classList.add('cr');
  });
}
new MutationObserver(markEntries).observe(document.getElementById('main'), { childList: true, subtree: true });
// V24: luu tien do trong trinh duyet
const SAVE_KEY = 'hoc-hop-nhat-tien-do-v31';
// V26: cau hoi trac nghiem, moi lua chon co giai thich
const MCQ = {"Tập đoàn mẫu": [{"q": "Vì sao Đức Thành không được cộng ngang cùng các công ty khác?", "c": 1, "o": [["Vì Đức Thành có lợi nhuận quá nhỏ", "Quy mô lợi nhuận không quyết định cách hợp nhất. Điều quyết định là Đại An có kiểm soát Đức Thành hay không."], ["Vì Đức Thành là công ty liên kết, Đại An không kiểm soát", "Đúng. Chỉ công ty con (do Đại An kiểm soát) mới được cộng ngang từng dòng tài sản, nợ, doanh thu, chi phí. Đại An chỉ giữ 30% Đức Thành, từ 20% đến 50% là có ảnh hưởng đáng kể nhưng không kiểm soát, nên Đức Thành là liên kết. Liên kết dùng phương pháp vốn chủ: không cộng ngang, chỉ ghi một dòng đầu tư và một dòng phần lãi 30% × lợi nhuận Đức Thành. Căn cứ: TT202 Điều 10 khoản 11 (chỉ công ty con được cộng từng chỉ tiêu), Điều 62 khoản 1 (liên kết theo phương pháp vốn chủ); ngưỡng 20% theo VAS 07 đoạn 04."], ["Vì Đức Thành không lập báo cáo tài chính", "Đức Thành có đủ số liệu trong bộ dữ liệu. Lý do là Đức Thành chỉ là liên kết, không phải công ty con."]]}, {"q": "Đại An giữ 100% Bảo Tín, Bảo Tín giữ 60% Đông Hải. Lợi ích của Đại An tại Đông Hải là bao nhiêu?", "c": 2, "o": [["100%", "100% là tỷ lệ của Đại An tại Bảo Tín. Lợi ích tại Đông Hải phải nhân theo chuỗi."], ["40%", "40% là phần của cổ đông không kiểm soát tại Đông Hải."], ["60%", "Đúng. Lợi ích tính theo chuỗi sở hữu: Đại An nắm 100% Bảo Tín, Bảo Tín nắm 60% Đông Hải, nên Đại An hưởng 100% × 60% = 60% lãi của Đông Hải. Phần còn lại 40% thuộc cổ đông ngoài, là NCI. Căn cứ: TT202 Điều 9 khoản 2 (lợi ích gồm trực tiếp và gián tiếp qua công ty con khác)."]]}], "Cộng ngang": [{"q": "Sau khi cộng ngang, số liệu đã dùng làm số hợp nhất được chưa?", "c": 0, "o": [["Chưa, vì còn khoản đầu tư, vốn công ty con và giao dịch nội bộ", "Đúng. Cộng ngang chỉ gộp số dư của từng đơn vị. Số cộng vẫn còn khoản đầu tư của mẹ vào con (trùng với vốn chủ của con), công nợ, doanh thu, cổ tức giữa các đơn vị trong tập đoàn. Phải ghi bút toán loại trừ những khoản này thì mới ra số hợp nhất. Căn cứ: TT202 Điều 10 khoản 11 (cộng từng chỉ tiêu rồi điều chỉnh) và Điều 16, 26, 30, 32 (loại đầu tư, hàng nội bộ, cổ tức, công nợ)."], ["Được, nếu mỗi cột đều cân Nợ và Có", "Từng cột cân chỉ cho thấy sổ của đơn vị đó cân. Các quan hệ nội bộ vẫn còn trong số cộng."], ["Được, nếu công ty mẹ sở hữu 100% mọi công ty con", "Sở hữu 100% vẫn có khoản đầu tư và giao dịch nội bộ phải loại, chỉ không có NCI."]]}], "Đầu tư và LTTM": [{"q": "Đại An mua 70% Cát Tường giá 3.845, tài sản thuần ngày mua 5.282. LTTM là bao nhiêu?", "c": 1, "o": [["Không có, vì giá mua thấp hơn 5.282", "Phải so giá mua với phần 70% của tài sản thuần, không so với toàn bộ 5.282."], ["147,6", "Đúng. LTTM = giá mua − phần của bên mua trong tài sản thuần. Phần 70% của Đại An = 70% × 5.282 = 3.697,4. LTTM = 3.845 − 3.697,4 = 147,6. Phần 30% còn lại 1.584,6 là NCI, không liên quan tới LTTM."], ["1.584,6", "1.584,6 là NCI: 30% × 5.282, không phải LTTM."]]}, {"q": "Năm 2027, phần LTTM đã phân bổ năm 2026 được ghi Nợ vào đâu?", "c": 2, "o": [["642, cùng với phân bổ năm nay", "Ghi vào 642 sẽ tính chi phí năm trước vào kết quả năm nay, làm giảm lợi nhuận 2027 sai 141,18."], ["279", "279 là bên ghi Có, vì LTTM giảm đi."], ["421", "Đúng. Bảng hợp nhất mỗi năm lập lại từ số cộng ngang, mà sổ của đơn vị không có LTTM. Phần phân bổ năm 2026 (141,18) đã làm giảm lợi nhuận năm 2026, nên năm 2027 ghi lại qua lợi nhuận chưa phân phối: Nợ 421, Có 279. Chỉ phần phân bổ của năm 2027 mới ghi Nợ 642. Căn cứ: TT202 Điều 20 khoản 3 (từ kỳ thứ hai phản ánh cả số lũy kế đã phân bổ đến đầu kỳ qua lợi nhuận chưa phân phối)."]]}], "Hàng tồn kho nội bộ": [{"q": "Năm 2026: Cát Tường bán cho Đại An 7.500, Đại An còn tồn 3.750. Phải loại bao nhiêu doanh thu nội bộ?", "c": 2, "o": [["3.750, phần còn tồn", "Phần còn tồn chỉ quyết định lãi chưa thực hiện. Doanh thu nội bộ vẫn phải loại toàn bộ."], ["750, phần lãi", "750 là lãi chưa thực hiện trong tồn kho, là bút toán riêng."], ["7.500, toàn bộ doanh thu nội bộ", "Đúng. Với tập đoàn, bán hàng giữa Cát Tường và Đại An chỉ là chuyển hàng trong nội bộ, chưa có doanh thu. Vì vậy loại toàn bộ doanh thu nội bộ 7.500 (và giá vốn tương ứng), không phụ thuộc hàng đã bán ra ngoài hay chưa. Số tồn 3.750 chỉ dùng để tính lãi chưa thực hiện: 3.750 × 20% = 750, là bút toán riêng. Căn cứ: TT202 Điều 26 khoản 1."]]}, {"q": "Hàng tồn đầu năm 2027 mua nội bộ đã bán ra ngoài. Lãi trước đây bị loại nay xử lý thế nào?", "c": 0, "o": [["Nợ 421, Có 632: lãi được thực hiện trong năm nay", "Đúng. Năm 2026 lãi trong tồn kho đã bị loại, làm giảm lợi nhuận năm 2026. Năm 2027 hàng đã bán ra ngoài nên lãi đó nay đã thực hiện. Vì bảng lập lại từ đầu: phần đã giảm năm trước ghi Nợ 421; năm nay giá vốn trên sổ đơn vị đang cao (gồm lãi nội bộ) nên ghi Có 632 để giảm giá vốn, lợi nhuận năm nay tăng tương ứng. Căn cứ: TT202 Điều 26 khoản 1 (lãi chưa thực hiện trong tồn kho đầu kỳ phải loại khỏi giá vốn kỳ này)."], ["Không cần ghi gì", "Bảng hợp nhất lập lại từ đầu. Không ghi thì lãi đã thực hiện năm nay sẽ không được phản ánh đúng."], ["Tiếp tục ghi Có 156", "Hàng đã bán hết nên không còn tồn kho để giảm."]]}], "Công nợ và vay nội bộ": [{"q": "Năm 2027: Cát Tường ghi phải thu 1.500, Đại An ghi phải trả 1.350. Ngày 31/12/2027 Đại An chuyển khoản trả 150, tiền về Cát Tường ngày 02/01/2028. Làm gì trước khi bù trừ?", "c": 1, "o": [["Bù trừ 1.500 rồi để lệch vào chi phí", "Không được đưa chênh lệch vào chi phí khi chưa xác định bản chất. Đây là tiền đang đi trên đường."], ["Ghi Nợ 113, Có 131 số 150", "Đúng. Trước khi bù trừ phải tìm nguyên nhân chênh lệch. Đại An đã chuyển khoản 150 ngày 31/12 nên ghi giảm phải trả, còn tiền đến Cát Tường ngày 02/01 năm sau. Với tập đoàn, 150 này là tiền đang chuyển, vẫn là tài sản: Nợ 113, Có 131 số 150. Sau đó hai bên cùng còn 1.350, bù trừ Nợ 331, Có 131 số 1.350. Căn cứ: TT202 Điều 32 khoản 1, 2 (đối chiếu số dư nội bộ rồi loại trừ hoàn toàn)."], ["Sửa số Đại An thành 1.500 cho khớp", "Không bù trừ hay sửa cho khớp. Phải tìm nguyên nhân rồi sửa đúng khoản bị ghi sai."]]}], "Ma trận công nợ": [{"q": "Tổng phải thu và tổng phải trả nội bộ gần khớp. Có cần đối chiếu từng cặp không?", "c": 0, "o": [["Có, vì chênh lệch các cặp có thể triệt tiêu nhau", "Đúng. Tổng khớp không có nghĩa từng cặp khớp. Ví dụ ghi nhầm đối tượng: Cát Tường nợ Đông Hải 50 nhưng ghi thành nợ Bảo Tín, tạo một ô lệch +50 và một ô lệch −50. Hai ô triệt tiêu nhau nên tổng không lộ, nhưng cả hai cặp đều sai và bút toán loại trừ từng cặp sẽ sai. Căn cứ: TT202 Điều 32 khoản 2 (lập bảng tổng hợp và đối chiếu số dư nội bộ trước khi loại trừ)."], ["Không, tổng khớp là đủ", "Trong bài, ô Đông Hải với Cát Tường là 50 và Bảo Tín với Cát Tường là (50), tổng không thấy gì nhưng vẫn sai."], ["Chỉ cần khi tổng lệch trên ngưỡng", "Tổng lệch nhỏ vẫn có thể do hai cặp lệch ngược chiều bù nhau, nên vẫn phải đối chiếu từng cặp (TT202 Điều 32 khoản 2)."]]}], "Cổ tức nội bộ": [{"q": "Năm 2027: Cát Tường (Đại An giữ 70%) trả cổ tức 80. Phần trả cho cổ đông không kiểm soát xử lý thế nào?", "c": 2, "o": [["Ghi Nợ 515 số 80", "Đại An chỉ ghi thu nhập 56. Phần 24 không nằm trong 515 của tập đoàn."], ["Giữ nguyên, không ghi gì", "Khoản này đã ra khỏi tập đoàn và làm giảm phần của NCI, nên phải phản ánh vào NCI."], ["Ghi Nợ 429 số 24", "Đúng. Cát Tường trả 80: Đại An nhận 70% × 80 = 56, là thu nhập nội bộ nên loại khỏi 515. Phần 30% × 80 = 24 trả cho cổ đông ngoài là tiền ra khỏi tập đoàn, làm giảm phần của NCI trong tài sản thuần Cát Tường: Nợ 429 số 24. Có 421 số 80 vì toàn bộ cổ tức đã làm giảm lợi nhuận chưa phân phối của Cát Tường. Căn cứ: TT202 Điều 30 (loại cổ tức mẹ được chia) và Điều 22 (NCI giảm theo cổ tức trả cho cổ đông ngoài)."]]}], "Cổ đông không kiểm soát": [{"q": "Cát Tường (70%) bán hàng cho Đại An, còn lãi chưa thực hiện. NCI có chịu phần lãi này không?", "c": 0, "o": [["Có, vì lãi nằm ở Cát Tường là bên bán", "Đúng. Lãi chưa thực hiện nằm trong lợi nhuận của bên bán Cát Tường. NCI hưởng 30% lợi nhuận Cát Tường, nên phải tính trên lợi nhuận đã loại lãi chưa thực hiện: NCI = 30% × (lãi Cát Tường − lãi chưa thực hiện sau thuế). Nếu bên bán là Đại An (bán xuôi) thì NCI không chịu. Căn cứ: TT202 Điều 26 khoản 1 (công ty con bán thì lãi chưa thực hiện phân bổ giữa mẹ và NCI; mẹ bán thì không ảnh hưởng NCI)."], ["Không, vì Đại An đang giữ hàng", "Bên giữ hàng không quyết định. Lãi được ghi ở bên bán là Cát Tường."], ["Chỉ chịu khi hàng đã bán ra ngoài", "Khi hàng đã bán ra ngoài thì lãi đã thực hiện, không còn phần phải loại."]]}, {"q": "Theo TT202, công ty con lỗ làm phần của NCI vượt số NCI đang có thì sao?", "c": 1, "o": [["NCI dừng ở 0, mẹ chịu phần còn lại", "Đây là cách của VAS 25 đoạn 24. TT202 Điều 21 chia lỗ cho NCI theo tỷ lệ."], ["NCI vẫn chịu theo tỷ lệ, có thể ra số âm", "Đúng. TT202 Điều 21 chia lỗ cho NCI đúng theo tỷ lệ sở hữu, kể cả khi làm NCI âm. Ví dụ trong bài: con lỗ 1.000, NCI 30% chịu 300 trong khi phần NCI đang có chỉ 200, nên NCI cuối kỳ = 200 − 300 = −100."], ["Ghi phần vượt vào lợi thế thương mại", "Lỗ của công ty con không liên quan đến LTTM."]]}], "Công ty liên kết": [{"q": "Năm 2027: Đại An nhận cổ tức 15 từ Đức Thành. Trên hợp nhất ghi thế nào?", "c": 2, "o": [["Giữ là doanh thu tài chính", "Lãi của Đức Thành đã được ghi qua phần lãi liên kết. Giữ 515 sẽ tính hai lần."], ["Tăng giá trị đầu tư 15", "Cổ tức làm tài sản của Đức Thành giảm nên giá trị đầu tư phải giảm, không tăng."], ["Nợ 515, Có 222 số 15", "Đúng. Theo phương pháp vốn chủ, phần lãi 30% của Đức Thành đã được ghi tăng giá trị đầu tư khi Đức Thành có lãi. Khi nhận cổ tức, tài sản của Đức Thành giảm và tiền chuyển sang Đại An, nên giá trị khoản đầu tư giảm tương ứng. Nếu vẫn ghi 515 thì lãi bị tính hai lần. Vì vậy: Nợ 515, Có 222 số 15. Căn cứ: TT202 Điều 62 khoản 1 (cổ tức nhận từ liên kết ghi giảm giá trị ghi sổ khoản đầu tư)."]]}, {"q": "LTTM trong khoản đầu tư vào liên kết được xử lý thế nào theo TT202?", "c": 0, "o": [["Nằm trong giá trị đầu tư và không phân bổ", "Đúng. Theo TT202 Điều 62 và 65, LTTM của khoản đầu tư vào liên kết nằm luôn trong giá trị khoản đầu tư và không phân bổ."], ["Phân bổ đều 10 năm như công ty con", "Đó là cách cho công ty con. TT202 Điều 62 nói LTTM của liên kết không phân bổ."], ["Ghi riêng vào mã 279", "Mã 279 dùng cho LTTM công ty con. LTTM của liên kết nằm trong giá trị đầu tư."]]}], "Thực hành bảng hợp nhất": [{"q": "Năm 2027, nếu tắt E07 thì hàng tồn kho hợp nhất thay đổi thế nào?", "c": 1, "o": [["Giảm 375", "E07 ghi Có 156 để giảm tồn kho. Tắt đi thì tác động ngược lại."], ["Tăng 375, từ 14.459 lên 14.834", "Đúng. E07 loại lãi chưa thực hiện trong tồn kho cuối năm 2027: Nợ 632, Có 156 số 375. Tắt E07 thì bỏ dòng Có 156 đó, nên tồn kho hợp nhất tăng lại 375: 14.459 + 375 = 14.834, tức vẫn còn mang lãi nội bộ. Căn cứ: TT202 Điều 26 khoản 1."], ["Không đổi", "E07 có dòng Có 156 số 375 nên tồn kho phải đổi."]]}], "Báo cáo hợp nhất": [{"q": "Theo TT202, lợi ích cổ đông không kiểm soát nằm ở đâu trên báo cáo tình hình tài chính?", "c": 1, "o": [["Trong nợ phải trả", "NCI không phải nghĩa vụ phải trả."], ["Trong vốn chủ sở hữu", "Đúng. Theo TT202 Điều 21 khoản 1, NCI là phần vốn chủ của công ty con thuộc cổ đông ngoài, trình bày trong vốn chủ sở hữu thành một chỉ tiêu riêng (mã 429). Căn cứ: TT202 Điều 10 khoản 11 điểm c."], ["Trừ vào tài sản", "NCI nằm bên nguồn vốn, không trừ vào tài sản."]]}], "Phạm vi và tỷ lệ": [{"q": "Mẹ giữ 60% con và 10% cháu. Con giữ 40% cháu. Lợi ích của mẹ tại cháu là bao nhiêu?", "c": 2, "o": [["50%", "50% là tỷ lệ biểu quyết (10% + 40%), dùng để xét kiểm soát."], ["24%", "24% mới là phần gián tiếp, còn thiếu 10% mẹ giữ trực tiếp."], ["34%", "Đúng. Lợi ích là phần lãi mẹ thực sự hưởng. Mẹ giữ trực tiếp 10% cháu. Phần qua con phải nhân theo chuỗi: mẹ hưởng 60% của 40% = 24%. Tổng 10% + 24% = 34%. Số 50% (10% + 40%) là tỷ lệ biểu quyết, chỉ dùng để xét kiểm soát."]]}, {"q": "Công ty mẹ có ý định thoái vốn khỏi một công ty con. Đã được dừng hợp nhất chưa?", "c": 0, "o": [["Chưa, riêng ý định thì chưa đủ", "Đúng. TT202 Điều 10 khoản 6: kết quả của công ty con chỉ chấm dứt đưa vào hợp nhất từ ngày công ty mẹ thực sự chấm dứt quyền kiểm soát. Ý định thoái vốn, kể cả đã có nghị quyết, chưa làm mất quyền kiểm soát, nên vẫn hợp nhất đến ngày mất kiểm soát."], ["Rồi, kể từ ngày có nghị quyết", "Nghị quyết thể hiện ý định, chưa đủ để dừng hợp nhất."], ["Rồi, nếu công ty con khác ngành", "Công ty con kinh doanh khác ngành vẫn phải hợp nhất."]]}], "Bảng tách chênh lệch đầu tư": [{"q": "Kiến An chia cổ tức bằng cổ phiếu. Giá trị đầu tư trên sổ Đại An thay đổi thế nào?", "c": 1, "o": [["Tăng theo phần vốn được chia", "Trong tình huống này Đại An chỉ tăng số cổ phiếu, nên không có gì đối ứng để loại trừ phần vốn tăng."], ["Không tăng, chỉ tăng số cổ phiếu", "Đúng. Cổ tức bằng cổ phiếu chỉ chuyển lợi nhuận của Kiến An sang vốn góp; Đại An không bỏ thêm tiền nên giá gốc đầu tư không đổi, chỉ số cổ phiếu tăng. Phần vốn tăng của Đại An (70% × 1.000 = 700) không có khoản đầu tư để loại, nên chuyển sang 4118 (Nợ 4111, Có 4118 số 700). Bảng tách vì vậy cần thêm cột điều chỉnh chênh lệch đối chiếu vốn. Căn cứ: TT202 Điều 14 khoản 4, Điều 16 khoản 3 (con dùng lợi nhuận sau ngày mua để phát hành thêm cổ phiếu thì phần vốn tăng mẹ được hưởng ghi vào vốn khác)."], ["Giảm theo lợi nhuận của Kiến An", "Lợi nhuận Kiến An giảm do chuyển sang vốn, không làm giảm giá gốc đầu tư."]]}], "Make up và Revert": [{"q": "Bảo Tín ghi Quang Minh theo vốn chủ, trong khi Quang Minh là con của Cát Tường. Vì sao phải Revert?", "c": 0, "o": [["Vì Quang Minh đã hợp nhất toàn bộ, giữ lại sẽ tính trùng", "Đúng. Quang Minh là công ty con của tập đoàn nên đã được cộng ngang toàn bộ tài sản, nợ và lãi qua cột Quang Minh. Nếu giữ phần vốn chủ Bảo Tín đang ghi (phần lãi theo tỷ lệ 20%) thì lãi của Quang Minh vào hợp nhất hai lần. Revert là đảo phần vốn chủ đó về giá gốc, rồi loại trừ đầu tư như với công ty con. Căn cứ: TT202 Điều 10 khoản 11 và Điều 16 (công ty con loại trừ đầu tư theo giá gốc, không theo vốn chủ)."], ["Vì Bảo Tín không được dùng vốn chủ trong mọi trường hợp", "Vốn chủ vẫn đúng cho liên kết. Vấn đề ở đây là Quang Minh là công ty con của tập đoàn."], ["Vì Quang Minh đang lỗ", "Lãi hay lỗ không phải lý do. Lý do là tránh tính trùng."]]}, {"q": "Đại An giữ 25% Mỹ Hòa, Cát Tường giữ 5% đang ghi đầu tư khác. Trên hợp nhất phần 5% xử lý sao?", "c": 2, "o": [["Giữ nguyên ở 228 theo giá gốc", "Cộng cả tập đoàn đã có ảnh hưởng đáng kể, nên giữ ở 228 là phân loại sai."], ["Loại trừ như đầu tư công ty con", "30% ảnh hưởng đáng kể chưa phải kiểm soát."], ["Phân loại sang liên kết và tính theo vốn chủ", "Đúng. Trên tập đoàn, Đại An 25% + Cát Tường 5% = 30% biểu quyết, đủ ảnh hưởng đáng kể, nên Mỹ Hòa là liên kết của tập đoàn dù Cát Tường ghi 228. Make up gồm hai bước: phân loại lại 228 sang 222 (100), rồi ghi phần lãi theo vốn chủ của phần 5% kể từ ngày đầu tư (60). Căn cứ: TT202 Điều 61 khoản 3 (phần sở hữu của tập đoàn trong liên kết gộp phần của mẹ và các công ty con)."]]}], "Mua rẻ và mua nhiều lần": [{"q": "Giá phí nhỏ hơn phần sở hữu trong giá trị hợp lý tài sản thuần. Bước đầu tiên là gì?", "c": 1, "o": [["Ghi ngay lãi vào kết quả kinh doanh", "VAS 11 đoạn 55 yêu cầu xem lại trước, phần chênh lệch còn lại mới ghi vào kết quả."], ["Xem lại việc xác định giá trị hợp lý và giá phí", "Đúng. VAS 11 đoạn 55 yêu cầu soát lại việc xác định giá trị hợp lý của tài sản, nợ và giá phí trước. Phần chênh còn lại sau khi soát mới ghi ngay vào kết quả kinh doanh (thu nhập khác)."], ["Ghi LTTM âm và phân bổ 10 năm", "Không có LTTM âm để phân bổ trong trường hợp này."]]}, {"q": "Phần cũ 30% có giá trị hợp lý 420, mua thêm 40% giá 600, giá trị hợp lý tài sản thuần 1.300. LTTM là bao nhiêu?", "c": 0, "o": [["110", "Đúng. Khi mua nhiều lần đến lúc đạt kiểm soát, phần cũ được đánh giá lại theo giá trị hợp lý (TT202 Điều 10 khoản 9 điểm b, Điều 15). Giá phí trên hợp nhất = 420 phần cũ + 600 lần mua mới = 1.020. Tổng tỷ lệ 30% + 40% = 70%, phần tài sản thuần = 70% × 1.300 = 910. LTTM = 1.020 − 910 = 110."], ["70", "Đây là khi dùng giá trị theo vốn chủ 380 cho phần cũ, thay vì giá trị hợp lý 420 như TT202 Điều 10 khoản 9 điểm b."], ["80", "Đây là chỉ tính phần mua thêm: 600 − 40% × 1.300. Khi đạt kiểm soát phải tính cả phần đã giữ."]]}], "Vốn công ty con biến động": [{"q": "Công ty con phát hành thêm cổ phiếu làm tỷ lệ của mẹ đổi, không mất kiểm soát. Chênh lệch ghi vào đâu?", "c": 2, "o": [["Kết quả kinh doanh hợp nhất", "Không mất kiểm soát thì không ghi lãi, lỗ vào kết quả."], ["Lợi thế thương mại", "Không tạo LTTM mới vì không có hợp nhất kinh doanh mới."], ["421, đối ứng 429", "Đúng. Mẹ vẫn kiểm soát nên đây chỉ là giao dịch giữa các chủ sở hữu của tập đoàn (mẹ và NCI), không có lãi lỗ và không tạo LTTM (TT202 Điều 54). Phần thay đổi giữa mẹ và NCI ghi qua 421 và 429. Ví dụ Tân Phú: phần của mẹ tăng 360 trong khi góp 400, nên Nợ 421, Có 429 số 40."]]}, {"q": "Cổ phiếu ưu đãi được phân loại là nợ phải trả. Cổ tức ưu đãi xử lý thế nào?", "c": 0, "o": [["Là chi phí tài chính, không điều chỉnh thêm", "Đúng. Cổ phiếu ưu đãi phân loại là nợ phải trả thì cổ tức ưu đãi là chi phí lãi (chi phí tài chính), đã trừ trong lợi nhuận của con. Lợi nhuận còn lại thuộc cổ phiếu phổ thông, chia NCI theo tỷ lệ phổ thông, không cần tách thêm. Chỉ khi ưu đãi là vốn chủ mới tách cổ tức ưu đãi cho NCI trước. Căn cứ: TT202 Điều 23 khoản 1 điểm a."], ["Tách cho NCI trước khi chia lợi nhuận", "Đó là trường hợp phân loại vốn chủ."], ["Ghi giảm 421", "Khoản này đã là chi phí, không đi qua 421."]]}, {"q": "Đại An mua thêm 10% một công ty con khi đã kiểm soát. Chênh lệch giá mua xử lý thế nào?", "c": 1, "o": [["Ghi thêm LTTM", "Không đổi kiểm soát nên không tạo LTTM mới."], ["Ghi vào vốn chủ", "Đúng. Đã kiểm soát rồi thì mua thêm chỉ là mua lại phần của NCI, giao dịch giữa các chủ sở hữu. Không tạo LTTM mới, không ghi lãi lỗ. NCI giảm theo phần tài sản thuần mua lại, chênh lệch với giá mua ghi 421. Ví dụ trong bài: mua 10% giá 180 khi tài sản thuần 1.500: Nợ 429 150, Nợ 421 30, Có 221 180. Căn cứ: TT202 Điều 10 khoản 10."], ["Ghi vào kết quả kinh doanh", "Giao dịch không đổi kiểm soát không đi qua kết quả kinh doanh."]]}], "Đổi trạng thái": [{"q": "Công ty con bị mất kiểm soát giữa năm. Kết quả kinh doanh của nó hợp nhất đến khi nào?", "c": 0, "o": [["Đến ngày mất kiểm soát", "Đúng. Công ty con chỉ được hợp nhất trong thời gian mẹ kiểm soát. Kết quả kinh doanh hợp nhất đến ngày mất kiểm soát. Từ ngày đó, nếu còn ảnh hưởng đáng kể thì phần còn lại dùng phương pháp vốn chủ; nếu không thì ghi là đầu tư khác. Căn cứ: TT202 Điều 10 khoản 6 (kết quả của công ty con đưa vào hợp nhất từ ngày nắm quyền kiểm soát đến ngày chấm dứt kiểm soát); Điều 48 khoản 3, 4 (phần còn lại thành liên kết hoặc đầu tư khác)."], ["Hết năm tài chính", "Sau ngày mất kiểm soát, tập đoàn không còn hợp nhất số của đơn vị đó."], ["Không hợp nhất cả năm", "Trước ngày mất kiểm soát nó vẫn là công ty con."]]}], "Chuyển giao trong tập đoàn": [{"q": "Cát Tường bán công ty con Xuân Hòa giá gốc 500 cho Đại An giá 650. Lãi 150 trên hợp nhất xử lý thế nào?", "c": 2, "o": [["Giữ lại vì giá bán là giá thị trường", "Giá nào cũng vậy, giao dịch trong tập đoàn không tạo lãi cho tập đoàn."], ["Ghi vào lợi thế thương mại mới", "Đây là kiểm soát chung, LTTM ban đầu giữ nguyên."], ["Loại hết lãi của bên bán", "Đúng. Cát Tường và Đại An cùng trong tập đoàn, Xuân Hòa vẫn do tập đoàn kiểm soát trước và sau giao dịch. Với tập đoàn không có gì thay đổi, nên lãi 650 − 500 = 150 của Cát Tường là lãi nội bộ, loại hết (Nợ 515, Có 221). Chỉ phải ghi lại phần chia giữa mẹ và NCI: NCI tăng 30% × 650 − 30% × 600 = 15. Căn cứ: TT202 Điều 55, 56 (chuyển công ty con giữa các đơn vị trong tập đoàn)."]]}], "Sáp nhập công ty con": [{"q": "Trên sổ riêng, LTTM do mua tài sản thuần không hình thành quan hệ mẹ con (không dưới kiểm soát chung) ghi vào đâu?", "c": 1, "o": [["279", "279 dùng trên hợp nhất cho quan hệ mẹ con."], ["242", "Đúng. Mua tài sản thuần (không mua cổ phần) thì không có quan hệ mẹ con, không lập hợp nhất. Theo Phụ lục II TT99, LTTM phát sinh trên sổ riêng ghi vào 242 rồi phân bổ dần. Ngoại lệ: dưới kiểm soát chung thì không ghi LTTM. Mã 279 chỉ có trên báo cáo hợp nhất."], ["Ghi thẳng vào chi phí", "Khoản này được theo dõi ở 242 chứ không ghi hết vào chi phí ngay."]]}], "Thu chi khác chỉ tiêu": [{"q": "Bút toán tự động loại vào 632, nhưng bên mua ghi vào 641. Hậu quả là gì?", "c": 0, "o": [["Tổng lợi nhuận vẫn đúng, nhưng giá vốn và chi phí bán hàng bị sai", "Đúng. Bút toán tự động ghi Nợ 511, Có 632, trong khi bên mua ghi chi phí vào 641. Doanh thu giảm và tổng chi phí giảm cùng một số nên tổng lợi nhuận vẫn đúng. Nhưng giá vốn bị giảm thừa, còn chi phí bán hàng vẫn giữ số nội bộ, nên hai chỉ tiêu này sai. Phải sửa tay: Nợ 632, Có 641."], ["Tổng lợi nhuận bị sai", "Nợ và Có vẫn đủ số nên tổng lợi nhuận không đổi, chỉ sai chỉ tiêu."], ["Không ảnh hưởng gì", "Giá vốn bị giảm thừa và chi phí bán hàng còn cao, báo cáo vẫn sai."]]}], "Dự phòng nội bộ": [{"q": "Con nợ là công ty liên kết. Dự phòng phải thu đơn vị đó trên hợp nhất xử lý thế nào?", "c": 1, "o": [["Hoàn hết như dự phòng nội bộ", "Khoản phải thu liên kết không bị loại trừ nên dự phòng không phải hoàn."], ["Giữ nguyên", "Đúng. Công ty liên kết không nằm trong phạm vi hợp nhất, nên công nợ với liên kết không bị loại trừ, vẫn là phải thu với bên ngoài. Dự phòng cho khoản phải thu đó vẫn đúng với tập đoàn, nên giữ nguyên. Căn cứ: TT202 Điều 35 chỉ loại dự phòng phải thu đối với công nợ giữa các đơn vị trong tập đoàn; công nợ với liên kết không bị loại (TT202 Điều 32 khoản 1 chỉ áp dụng nội bộ tập đoàn)."], ["Chuyển sang giảm giá trị đầu tư", "Đây là dự phòng phải thu, không phải khoản đầu tư."]]}, {"q": "Hoàn dự phòng nội bộ làm lợi nhuận hợp nhất tăng. Phát sinh thuế gì?", "c": 2, "o": [["Thuế TNDN hiện hành phải nộp thêm", "Thuế hiện hành tính theo từng đơn vị, không đổi vì bút toán hợp nhất."], ["Không phát sinh thuế", "Lợi nhuận hợp nhất đã tăng so với số đã tính thuế, nên có chênh lệch tạm thời."], ["Thuế hoãn lại phải trả", "Đúng. Khoản dự phòng đã được trừ khi tính thuế ở đơn vị. Trên hợp nhất hoàn dự phòng làm lợi nhuận kế toán cao hơn phần đã tính thuế, tạo chênh lệch tạm thời chịu thuế. Ghi thuế hoãn lại phải trả: Nợ 821, Có 347 = thuế suất × số hoàn (ví dụ 20% × 100 = 20). Thuế hiện hành không đổi vì tính theo từng đơn vị. Căn cứ: TT202 Điều 35 khoản 1 điểm b (dự phòng được tính là chi phí được trừ thì ghi Nợ chi phí thuế hoãn lại, Có thuế hoãn lại phải trả)."]]}], "Hàng thành TSCĐ, góp vốn, dự phòng hàng": [{"q": "Lãi nội bộ 200 nằm trong nguyên giá TSCĐ, khấu hao 5 năm. Lãi được thực hiện thế nào?", "c": 0, "o": [["Dần qua khấu hao, mỗi năm 40", "Đúng. Lãi 200 nằm trong nguyên giá bên mua. Với tập đoàn tài sản vẫn trong nội bộ, chỉ khi dùng dần thì phần lãi mới đi vào chi phí qua khấu hao. Khấu hao 5 năm nên mỗi năm bên mua khấu hao thừa 200 / 5 = 40; hợp nhất giảm chi phí khấu hao 40 và phần lãi chưa thực hiện giảm 40 mỗi năm. Căn cứ: TT202 Điều 28."], ["Thực hiện hết khi đưa vào sử dụng", "Tài sản vẫn ở trong tập đoàn, chưa có giao dịch với bên ngoài."], ["Không bao giờ thực hiện", "Lãi thực hiện dần qua khấu hao hoặc khi bán tài sản ra ngoài."]]}, {"q": "Giá gốc bên bán 80, bên mua 100, giá trị thuần 70. Dự phòng trên hợp nhất giữ bao nhiêu?", "c": 1, "o": [["30", "30 là số bên mua trích theo giá 100. Trên hợp nhất giá trị hàng chỉ là 80."], ["10", "Đúng. Trên hợp nhất, hàng ghi theo giá gốc của tập đoàn 80 (giá bên bán), không phải 100. So với giá trị thuần 70, dự phòng cần = 80 − 70 = 10. Bên mua đã trích 100 − 70 = 30, nên loại 30 − 10 = 20. Căn cứ: TT202 Điều 39."], ["0", "Giá trị thuần 70 vẫn thấp hơn giá gốc 80, nên vẫn có dự phòng."]]}], "Ngân hàng thành viên": [{"q": "Ngân hàng trong tập đoàn cho nhiều đơn vị vay. Bù trừ thế nào?", "c": 2, "o": [["Bù trừ theo tổng số dư", "Tổng số dư gộp cả khoản cho khách hàng ngoài tập đoàn vay 480, khoản này không phải nội bộ."], ["Không bù trừ vì ngân hàng là ngành đặc thù", "Vẫn là khoản vay nội bộ, phải loại trừ (TT202 Điều 31); chỉ cần đối chiếu theo từng khế ước."], ["Đối chiếu theo từng khế ước rồi bù trừ", "Đúng. Mỗi khế ước có tình trạng khác nhau: Bảo Tín vay 300 và Cát Tường vay 80 là vay nội bộ, phải loại (TT202 Điều 31); khách hàng ngoài tập đoàn vay 480 thì không loại. Vì vậy phải đối chiếu từng khế ước rồi mới biết loại bao nhiêu: 300 + 80 = 380."]]}], "Công trình và tài sản nội bộ": [{"q": "Trường Sơn là nhà thầu nội bộ đang lỗ cả đơn vị. Có được bỏ qua lãi chưa thực hiện của công trình không?", "c": 1, "o": [["Được, vì cả đơn vị đang lỗ", "Không dùng lỗ của cả đơn vị làm lý do bỏ qua."], ["Không, phải xét từng công trình", "Đúng. Lãi chưa thực hiện xét theo từng công trình, không theo kết quả của cả đơn vị. Trường Sơn lỗ chung nhưng công trình nội bộ này vẫn có lãi, phần lãi đó nằm trong XDCB và phải loại. Nếu một công trình bị lỗ thì giữ khoản lỗ, chỉ loại trừ khi chắc chắn thu hồi được. Căn cứ: TT202 Điều 10 khoản 11 điểm e, Điều 28 khoản 1."], ["Được, nếu công trình đã bàn giao", "Bàn giao trong tập đoàn không làm lãi thành đã thực hiện."]]}], "Chuyển đổi ngoại tệ": [{"q": "Quy đổi báo cáo công ty con USD: tài sản và nợ dùng tỷ giá nào?", "c": 0, "o": [["Tỷ giá cuối kỳ", "Đúng. Tài sản và nợ là số dư tại ngày báo cáo, nên quy đổi theo tỷ giá cuối kỳ. Kết quả kinh doanh phát sinh trong năm nên dùng tỷ giá thực tế (được dùng bình quân nếu chênh lệch không vượt biên độ tỷ giá giao ngay của NHNN). Vốn tại ngày mua dùng tỷ giá ngày mua. Chênh lệch do dùng các tỷ giá khác nhau ghi vào chênh lệch quy đổi. Căn cứ: TT202 Điều 58, Điều 59 khoản 3."], ["Tỷ giá bình quân", "Bình quân dùng cho kết quả kinh doanh."], ["Tỷ giá lịch sử", "Tỷ giá lịch sử dùng cho vốn."]]}, {"q": "Theo TT202 Điều 58 (TT43/2026 sửa), tỷ giá bình quân được dùng khi nào?", "c": 1, "o": [["Bất kỳ khi nào đơn vị chọn", "Phải kiểm tra mức lệch trước khi dùng."], ["Khi chênh lệch so với tỷ giá giao dịch không vượt biên độ tỷ giá giao ngay của NHNN", "Đúng. Theo TT202 Điều 58 (TT43/2026 sửa), doanh thu, chi phí được quy đổi theo tỷ giá bình quân nếu chênh lệch so với tỷ giá giao dịch thực tế không vượt biên độ tỷ giá giao ngay theo quy định của NHNN."], ["Chỉ khi lệch trên 20%", "Mức 20% là biên độ đầu kỳ và cuối kỳ trong quy định cũ, TT43/2026 không còn giữ."]]}], "Khép sổ": [{"q": "Ghi xong mọi bút toán, dòng Đầu tư vào công ty con trên số hợp nhất vẫn còn 90. Điều đó nói lên gì?", "c": 0, "o": [["Còn một khoản đầu tư vào công ty con chưa được loại trừ", "Đúng. Khoản đầu tư của công ty mẹ và phần vốn tương ứng của công ty con tại ngày mua phải loại hết, nên dòng này phải bằng 0. Còn 90 là còn khoản chưa loại, phải tìm ra trước khi chốt số. Căn cứ: TT202 Điều 14 khoản 1."], ["Đó là lợi thế thương mại", "Lợi thế thương mại nằm ở dòng riêng (mã số 279), không nằm ở Đầu tư vào công ty con."], ["Đó là phần của cổ đông không kiểm soát", "Phần này nằm ở vốn chủ sở hữu (mã số 429), không nằm ở tài sản."]]}], "Thuyết minh và bên liên quan": [{"q": "Giao dịch nào với bên liên quan vẫn phải thuyết minh trên hợp nhất?", "c": 0, "o": [["Giao dịch với liên doanh, liên kết", "Đúng. Giao dịch với công ty con đã bị loại trừ nên không còn trên số hợp nhất, không cần thuyết minh. Liên doanh, liên kết nằm ngoài phạm vi hợp nhất, giao dịch với họ vẫn còn trên số hợp nhất, nên phải thuyết minh là giao dịch với bên liên quan. Căn cứ: VAS 26 đoạn 04a, 25."], ["Giao dịch với công ty con đã loại trừ", "Đã loại trừ thì không cần thuyết minh."], ["Không có giao dịch nào, vì đã hợp nhất", "Hợp nhất chỉ loại phần với công ty con, liên kết vẫn còn."]]}, {"q": "Đại An bán cho Mỹ Hòa 1.200, trong đó 200 trước khi Mỹ Hòa thành công ty con. Phải loại trừ bao nhiêu?", "c": 1, "o": [["1.200", "200 phát sinh khi Mỹ Hòa còn là liên kết, không loại trừ như công ty con."], ["1.000", "Đúng. Chỉ loại trừ giao dịch phát sinh khi Mỹ Hòa đã là công ty con: 1.200 − 200 = 1.000. Phần 200 trước ngày đổi trạng thái là giao dịch với liên kết, giữ trên số hợp nhất và thuyết minh là giao dịch với bên liên quan."], ["200", "200 là phần trước ngày đổi trạng thái, ngược với phần phải loại."]]}], "Thay đổi theo TT99": [{"q": "Báo cáo năm 2026 của tập đoàn trong bài dùng tên và tài khoản theo văn bản nào?", "c": 2, "o": [["TT200, vì số dư ngày mua lập theo TT200", "Số dư 31/12/2025 lập theo TT200 nhưng đã chuyển sang TT99 đầu năm 2026 (TT99 Điều 29)."], ["Tùy doanh nghiệp chọn", "TT99 áp dụng bắt buộc cho năm tài chính bắt đầu từ 01/01/2026, không có quyền chọn."], ["TT99", "Đúng. TT99 áp dụng cho năm tài chính bắt đầu từ 01/01/2026 và thay TT200 từ thời điểm đó. Số dư 31/12/2025 lập theo TT200 được chuyển sang tên và mã tài khoản theo TT99 đầu năm 2026."]]}, {"q": "Áp dụng hồi tố đơn giản khi chuyển sang TT99 có nghĩa là gì?", "c": 0, "o": [["Không trình bày lại số so sánh, chỉ tính ảnh hưởng lũy kế đầu kỳ áp dụng", "Đúng. Hồi tố đơn giản: không trình bày lại số so sánh của các năm trước, chỉ tính ảnh hưởng lũy kế vào số dư đầu kỳ của năm bắt đầu áp dụng. Các bút toán cuốn chiếu trên bảng hợp nhất vẫn phải đổi sang mã tài khoản mới (TT99 Điều 29)."], ["Trình bày lại toàn bộ các năm trước", "Đây là hồi tố đầy đủ, không phải cách đơn giản."], ["Không phải làm gì", "Số dư vẫn phải chuyển sang mã mới theo TT99 Điều 29."]]}], "Hợp nhất mở rộng": [{"q": "Vì sao Hoa Sen và Mỹ Hòa không có cột riêng trong bảng mở rộng?", "c": 1, "o": [["Vì hai đơn vị không có số liệu", "Bài vẫn có bút toán cho cả hai đơn vị."], ["Vì Hoa Sen đã dừng hợp nhất và Mỹ Hòa là liên kết", "Đúng. Chỉ đơn vị đang là công ty con cuối kỳ mới có cột cộng ngang. Hoa Sen đã mất kiểm soát nên dừng hợp nhất. Mỹ Hòa là liên kết, dùng phương pháp vốn chủ, không cộng ngang. Vì vậy hai đơn vị chỉ xuất hiện qua bút toán (phần lãi liên kết, đầu tư). Căn cứ: TT202 Điều 10 khoản 6, 11 và Điều 62 khoản 1."], ["Vì hai đơn vị được sở hữu 100%", "Sở hữu 100% vẫn phải cộng cột riêng."]]}], "Từ cộng ngang đến hợp nhất": [{"q": "Cổ tức 30 trả cho cổ đông không kiểm soát ảnh hưởng thế nào?", "c": 2, "o": [["Giảm lợi nhuận hợp nhất 30", "Cổ tức là phân phối, không phải chi phí."], ["Tăng phần của công ty mẹ 30", "Khoản này không chuyển sang công ty mẹ."], ["Giảm NCI trên báo cáo tình hình tài chính, không ảnh hưởng lợi nhuận", "Đúng. Cổ tức là chia lợi nhuận cho chủ sở hữu, không phải chi phí, nên không làm giảm lợi nhuận hợp nhất. Phần trả cho cổ đông không kiểm soát là tiền ra khỏi tập đoàn, làm giảm phần của họ trong tài sản thuần, nên giảm NCI trên báo cáo tình hình tài chính 30. Căn cứ: TT202 Điều 22."]]}]};
MCQ['Tính tỷ lệ và phân loại lại'] = [
  { q: 'Công ty có tổng biểu quyết 55% nhưng lợi ích của công ty mẹ chỉ 33%. Phân loại trên tập đoàn là gì?', c: 2, o: [['Liên kết', 'Lợi ích 33% không quyết định phân loại. Kiểm soát được xét bằng biểu quyết.'], ['Đầu tư khác', 'Biểu quyết 55% đã trên ngưỡng kiểm soát, không thể là đầu tư khác nếu không có hồ sơ trái lại.'], ['Công ty con', 'Đúng. Kiểm soát được xét bằng tổng biểu quyết, gồm phần mẹ nắm trực tiếp và phần các công ty con của mẹ nắm, vì mẹ quyết định cách công ty con bỏ phiếu. 55% trên 50% nên là công ty con. Lợi ích 33% chỉ dùng để chia lợi nhuận: mẹ hưởng 33%, NCI hưởng 100% − 33% = 67%.'], ['Chưa kết luận được', 'Đã đủ căn cứ theo biểu quyết khi không có hồ sơ khác.']] },
  { q: 'Bảo Tín ghi đầu tư khác tại một công ty mà tổng biểu quyết toàn tập đoàn là 25%. Bút toán phân loại lại là gì?', c: 0, o: [['Nợ 222, Có 228', 'Đúng. Tại Bảo Tín khoản này ghi đầu tư khác (228), nhưng cộng cả tập đoàn có 25% biểu quyết, từ 20% đến 50% là ảnh hưởng đáng kể, nên trên tập đoàn là liên kết. Phân loại lại: Nợ 222, Có 228 theo giá gốc, sau đó Make up ghi thêm phần lãi theo vốn chủ.'], ['Nợ 228, Có 222', 'Đây là chiều ngược lại, từ liên kết về đầu tư khác.'], ['Nợ 221, Có 228', '25% chưa đạt kiểm soát nên chưa phải công ty con.'], ['Không cần bút toán', 'Phân loại tại đơn vị khác phân loại trên tập đoàn nên phải ghi.']] },
];
const mcqAns = {};
function mcqOne(id, q) {
  const a = mcqAns[kN(id)];
  const fb = a === undefined ? '' : a === q.c ? `<span class="fb ok">${q.o[a][1]}</span>` : `<span class="fb no">Chưa đúng. ${q.o[a][1]} Hãy chọn lại.</span>`;
  return `<div class="mcq" id="mcq-${id}"><p class="mcq-q">${q.q}</p>${q.o.map((o, i) => `<button type="button" class="mcq-o ${i === q.c ? 'ok' : 'no'}" data-mcq="${id}" data-o="${i}" aria-pressed="${a === i}">${o[0]}</button>`).join('')}<div role="status">${fb}</div></div>`;
}
function mcqHtml() {
  const t = LESSONS[lesson].t;
  const basic = lesson <= LESSONS.findIndex(l => l.t === BASIC_LAST);
  if (lesson === 0 && !moBai1()) return '';
  const list = (MCQ[t] || []).map((q, i) => basic && (year === 2026 && /2027/.test(q.q) || /^Năm 2026/.test(q.q) && year !== 2026) ? '' : mcqOne(lesson + '-' + i, q)).join(''); // v97: cau mo dau 'Nam 2026' chi hien o nam 2026 (so lieu nguon chi co o nam do)  // v90 (Ngo Ba Hung): bai khong co trac nghiem (Chuan hoa so lieu tu v88) thi khong loi
  return list ? box('Câu hỏi trắc nghiệm', list) : '';
}
const quizV = {}, quizDone = new Set();
let saveOn = true, scrollTimer;
// Sua boi Ngo Ba Hung - Ngay: 2026-11-16 (v44): danh sach chon but toan (bai 10, 35) thu gon, nho trang thai mo khi ve lai
let chonMo = false;
document.addEventListener('toggle', ev => { if (ev.target.classList && ev.target.classList.contains('chon') && !ev.target.classList.contains('ct-bt')) chonMo = ev.target.open; }, true);
//--- Ket thuc sua Ngo Ba Hung 2026-11-16 (v44) ---*
// Sua boi Ngo Ba Hung - Ngay: 2026-11-11 (V36): ghi chu tung bai, dang nhap va luu tien do theo tai khoan
const notes = {};
// SB_URL, SB_KEY, sess, keepSess, freshSess, dropSess nam o src/dang-nhap.js (v40)
let cloudTimer, cloudMsg = '';
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Sua boi Ngo Ba Hung - Ngay: 2026-11-17 (v47): ghi chu gap/mo o tung phan; phan da co ghi chu thi mo san; nut an/hien toan bo ghi chu
let anGhi = false;
// ghiMo: nguoi hoc tu mo/gap o nao thi nho trong phien, trang ve lai khong tu gap; chua dong toi thi mo khi da co ghi chu
const ghiMo = {};
document.addEventListener('toggle', ev => { if (ev.target.classList && ev.target.classList.contains('ghi-phan')) ghiMo[ev.target.dataset.k] = ev.target.open; }, true);
const coGhi = k => notes[k] ? ' (đã có)' : '', coGhiLT = k => notes[k] ? '📝 có ghi chú' : '';
// doc: nhan rieng cho trinh doc man hinh (co ten phan), de cac o ghi chu khong trung nhan
const ghiPhan = (k, nhan, doc) => `<details class="ghi-phan" data-k="${k}"${(k in ghiMo ? ghiMo[k] : notes[k]) ? ' open' : ''}><summary>📝 ${nhan}<span class="co">${coGhi(k)}</span></summary><textarea data-note="${k}" aria-label="${esc(doc || nhan)}">${esc(notes[k] || '')}</textarea></details>`;
// Bo qua card co id: noi dung card do bi ve lai bang innerHTML (vd #ic-detail) nen ghi chu se mat
// Bai 1 doi 2 phan sau khi phan loai xong: 4 phan do co data-ghi lam khoa rieng, khong dung so thu tu
function ganGhiPhan(main) {
  main.querySelectorAll(':scope > .card:not(.note):not([id])').forEach((c, i) => {
    const k = seenKey(lesson, year) + '#' + (c.dataset.ghi || i), h = c.querySelector(':scope > summary, h2, h3');
    c.insertAdjacentHTML('beforeend', ghiPhan(k, 'Ghi chú phần này', h ? 'Ghi chú phần: ' + h.textContent.trim() : 'Ghi chú phần thứ ' + (i + 1)));
    // Ly thuyet gap lai thi o ghi chu ben trong bi giau theo: bao o dong tieu de
    if (c.matches('.ly-thuyet')) c.querySelector(':scope > summary').insertAdjacentHTML('beforeend', `<span class="co">${coGhiLT(k)}</span>`);
  });
}
// Ghi chu cu cua ca bai giu nguyen khoa, doi thanh "Ghi chu chung cua bai"
const noteHtml = () => `<div class="card note">${ghiPhan(seenKey(lesson, year), 'Ghi chú chung của bài')}
  <p class="hint">${sess ? 'Ghi chú lưu theo tài khoản ' + esc(sess.email) + '.' : 'Ghi chú lưu trên trình duyệt này. Đăng nhập để lưu theo tài khoản.'}</p></div>`;
//--- Ket thuc sua Ngo Ba Hung 2026-11-17 (v47) ---*
// Sua boi Ngo Ba Hung - Ngay: 2026-11-17 (v50): ghim mot phan sang khung ben canh (dien thoai: khung duoi) de vua xem vua lam bai
// Ghim mot phan mot luc; doi bai thi bo ghim. Khung chi chep de xem (inert), khong luu vao tien do.
let ghimK = null, ghimBai = null, ghimObs, ghimTimer, ghimGon = false;
// v135 (Ngo Ba Hung 2026-12-22): thu gon khung dang xem (nguon so lieu, WP, phan ghim) thanh thanh nho o day man hinh; bam Hien thi mo lai dung cho cu
var hopGon = null; // { ds: [{ dl, cuon }], bai, nam }
function nutThuGon() { return '<button type="button" class="btn ghost" data-thu-gon title="Thu gọn để xem nội dung bài">▾ Thu gọn</button>'; }
function thuGonHop() {
  const ds = ['nguon-xem', 'wp-xem'].map(id => document.getElementById(id)).filter(d => d && d.open); // WP mo tu nguon so lieu thi nam tren
  if (!ds.length) return;
  hopGon = { bai: lesson, nam: year, ds: ds.map(dl => ({ dl, cuon: [dl, ...dl.querySelectorAll('*')].filter(e => e.scrollTop || e.scrollLeft).map(e => [e, e.scrollTop, e.scrollLeft]) })) };
  ds.slice().reverse().forEach(d => d.close());
  veThuGon(); document.querySelector('#thu-gon [data-hien="hop"]').focus({ preventScroll: true });
}
function boThuGon() { if (hopGon) { hopGon = null; veThuGon(); } }
function veThuGon() {
  let t = document.getElementById('thu-gon');
  if (!t) { t = document.createElement('div'); t.id = 'thu-gon'; t.setAttribute('role', 'region'); t.setAttribute('aria-label', 'Phần đang thu gọn'); document.body.append(t); }
  const dong = (k, ten) => `<div><strong>${ten}</strong><button type="button" class="btn" data-hien="${k}">▴ Hiện</button><button type="button" class="tg-bo" data-bo-gon="${k}" aria-label="Đóng hẳn">✕</button></div>`;
  const g = ghimGon && ghimK !== null && dsPhan()[ghimK];
  t.innerHTML = (g ? dong('ghim', '📌 ' + esc(g.dataset.ten)) : '') + (hopGon ? dong('hop', esc(hopGon.ds.at(-1).dl.querySelector('.wp-xem-dau strong').textContent)) : '');
  t.hidden = !t.innerHTML; document.body.classList.toggle('co-thu-gon', !t.hidden);
}
document.addEventListener('click', ev => {
  const thu = ev.target.closest('[data-thu-gon]'), hien = ev.target.closest('[data-hien]'), bo = ev.target.closest('[data-bo-gon]');
  if (thu) {
    if (!thu.closest('#ghim')) return thuGonHop();
    ghimGon = true; veGhim(); document.querySelector('#thu-gon [data-hien="ghim"]').focus({ preventScroll: true });
  } else if (hien && hien.dataset.hien === 'hop') {
    const h = hopGon; boThuGon();
    h.ds.forEach(({ dl, cuon }) => { dl.showModal(); cuon.forEach(([e, y, x]) => { e.scrollTop = y; e.scrollLeft = x; }); });
  } else if (hien) { ghimGon = false; veGhim(); }
  else if (bo && bo.dataset.boGon === 'hop') boThuGon();
  else if (bo) { ghimK = null; veGhim(); document.querySelectorAll('.nut-ghim').forEach(n => n.outerHTML = nutGhim(+n.dataset.ghim)); }
});
const dsPhan = () => document.querySelectorAll('#main > .card:not(.note):not([id])');
const nutGhim = i => `<button type="button" class="nut-ghim" data-ghim="${i}" aria-pressed="${ghimK === i}" title="Ghim phần này để vừa xem vừa làm bài">📌 ${ghimK === i ? 'Đang ghim' : 'Ghim'}</button>`;
function ganGhim() {
  if (ghimBai !== lesson) { ghimK = null; ghimGon = false; }
  if (hopGon && (hopGon.bai !== lesson || hopGon.nam !== year)) boThuGon();
  dsPhan().forEach((c, i) => {
    const s = c.matches('details') ? c.querySelector(':scope > summary') : null, h = s || c.querySelector('h2:not([hidden]), h3');
    c.dataset.ten = h ? (s ? s.firstChild.textContent : h.textContent).trim() : 'Phần ' + (i + 1);
    s ? s.insertAdjacentHTML('beforeend', nutGhim(i)) : c.insertAdjacentHTML('afterbegin', nutGhim(i));
  });
  veGhim();
}
function veGhim() {
  let a = document.getElementById('ghim');
  if (!a) { document.querySelector('.layout').insertAdjacentHTML('beforeend', '<aside id="ghim" aria-label="Phần đang ghim" hidden></aside>'); a = document.getElementById('ghim'); }
  if (ghimObs) ghimObs.disconnect();
  const c = ghimK === null ? null : dsPhan()[ghimK];
  if (!c) { ghimK = null; ghimGon = false; a.hidden = true; a.innerHTML = ''; document.body.classList.remove('co-ghim'); veThuGon(); return; }
  const b = c.cloneNode(true);
  b.querySelectorAll('.nguon-dong').forEach(e => e.remove()); // v118
  b.querySelectorAll('.ghi-phan, .nut-ghim, .co, [id]').forEach(e => e.classList.contains('ghi-phan') || e.classList.contains('nut-ghim') || e.classList.contains('co') ? e.remove() : e.removeAttribute('id'));
  if (b.matches('details')) { b.open = true; b.querySelector(':scope > summary').hidden = true; }
  const hd = b.querySelector('h2:not([hidden]), h3'); if (hd && hd.textContent.trim() === c.dataset.ten) hd.hidden = true; // tieu de da nam o dau khung
  a.innerHTML = `<div class="ghim-dau"><strong>📌 ${esc(c.dataset.ten)}</strong><span>${nutThuGon()}<button type="button" id="bo-ghim" aria-label="Bỏ ghim">✕</button></span></div><div class="ghim-nd"></div>`;
  // v101 (Ngo Ba Hung 2026-12-09): bo inert vi inert chan cuon bang rong; chi khoa o nhap, nut, link
  b.querySelectorAll('input, select, textarea, button').forEach(e => { e.disabled = true; e.tabIndex = -1; });
  b.querySelectorAll('a[href], [tabindex]').forEach(e => e.tabIndex = -1);
  a.querySelector('.ghim-nd').append(b);
  a.hidden = ghimGon; document.body.classList.toggle('co-ghim', !ghimGon); veThuGon();
  // Phan dang ghim tu ve lai mot phan (bang, chon but toan) thi chep lai
  ghimObs = new MutationObserver(lamMoiGhim);
  ghimObs.observe(c, { subtree: true, childList: true, characterData: true });
}
// v101 (Ngo Ba Hung 2026-12-09): keo chuot de xem bang rong trong khung ghim
let keoGhim = null;
document.addEventListener('pointerdown', ev => {
  if (ev.pointerType !== 'mouse' || ev.button) return;
  let e = ev.target.closest('.ghim-nd *');
  while (e && !e.matches('.ghim-nd') && !(e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible')) e = e.parentElement;
  if (!e || e.matches('.ghim-nd')) return;
  keoGhim = { e, x: ev.clientX, l: e.scrollLeft }; e.classList.add('dang-keo');
});
document.addEventListener('pointermove', ev => { if (keoGhim) keoGhim.e.scrollLeft = keoGhim.l - (ev.clientX - keoGhim.x); });
document.addEventListener('pointerup', () => { if (keoGhim) keoGhim.e.classList.remove('dang-keo'); keoGhim = null; });
const lamMoiGhim = () => { if (ghimK === null) return; clearTimeout(ghimTimer); ghimTimer = setTimeout(veGhim, 150); };
document.addEventListener('change', lamMoiGhim);
document.addEventListener('click', ev => {
  const g = ev.target.closest('[data-ghim]'), bo = ev.target.closest('#bo-ghim');
  if (!g && !bo) return;
  ev.preventDefault(); // nut nam trong dong tieu de ly thuyet: khong gap/mo ly thuyet
  ghimK = g && ghimK !== +g.dataset.ghim ? +g.dataset.ghim : null; ghimBai = lesson; ghimGon = false;
  document.querySelectorAll('.nut-ghim').forEach(n => n.outerHTML = nutGhim(+n.dataset.ghim));
  veGhim();
});
//--- Ket thuc sua Ngo Ba Hung 2026-11-17 (v50) ---*
function stateNow() {
  return { bo2: 1, nam99: 1, tachNam: 1, bo3: 1, bo4: 1, bo5: 1, seen: [...seen], pl1, chot, year, lesson, scroll: window.scrollY, off: [...off], labOff: [...labOff], xoff: [...xoff], calV, pickAns, icAns, quizV, quizDone: [...quizDone], mcqAns, notes, anGhi }; // v47 (Ngo Ba Hung): them anGhi
}
async function sbFetch(path, opt = {}) {
  const r = await fetch(SB_URL + path, { ...opt, headers: { apikey: SB_KEY, 'Content-Type': 'application/json', ...(sess ? { Authorization: 'Bearer ' + sess.access_token } : {}), ...(opt.headers || {}) } });
  const body = await r.text();
  if (!r.ok) { const err = new Error(body); err.status = r.status; throw err; }
  return body ? JSON.parse(body) : null;
}
// Sua boi Ngo Ba Hung - Ngay: 2026-11-16 (v44): lastSync = moc cap_nhat_luc ma tab nay da biet, de nhan ra tien do moi hon tu may khac
let lastSync = 0;
async function cloudPull() {
  await freshSess();
  const rows = await sbFetch('/rest/v1/hoc_tien_do?select=du_lieu,cap_nhat_luc&user_id=eq.' + sess.user_id);
  if (!rows.length) return null;
  lastSync = Date.parse(rows[0].cap_nhat_luc) || 0;
  return rows[0].du_lieu;
}
async function cloudPush(data, keepalive) {
  await freshSess();
  const luc = new Date().toISOString();
  await sbFetch('/rest/v1/hoc_tien_do?on_conflict=user_id', { method: 'POST', keepalive: !!keepalive, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: sess.user_id, du_lieu: data, cap_nhat_luc: luc }) });
  lastSync = Date.parse(luc);
}
// An tab hoac dong tab: day ngay thay doi dang cho, khong doi het 1,5 giay
function cloudFlush() {
  if (!SB_ON || !sess || !cloudTimer || !saveOn) return; // v60 (Ngo Ba Hung): da xoa tien do thi khong day trang thai cu len lai
  clearTimeout(cloudTimer); cloudTimer = null;
  cloudPush(stateNow(), true).catch(() => {});
}
// Quay lai tab: neu tai khoan co tien do moi hon (hoc tren may khac) thi tai ve truoc khi hoc tiep
async function cloudCheck() {
  if (!SB_ON || !sess || cloudTimer) return;
  const truoc = lastSync;
  try { await freshSess(); } catch (e) { return; }
  const r = await sbFetch('/rest/v1/hoc_tien_do?select=cap_nhat_luc&user_id=eq.' + sess.user_id).catch(() => []);
  if (!r.length || !(Date.parse(r[0].cap_nhat_luc) > truoc)) return;
  const data = await cloudPull().catch(() => null);
  if (!data || cloudTimer) return;
  const y = applyState(data);
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(stateNow())); } catch (e) {}
  cloudMsg = 'Đã tải tiến độ mới nhất của tài khoản.';
  drawAcct(); render(); window.scrollTo(0, y);
}
document.addEventListener('visibilitychange', () => { document.hidden ? cloudFlush() : cloudCheck(); });
addEventListener('pagehide', cloudFlush);
//--- Ket thuc sua Ngo Ba Hung 2026-11-16 (v44) ---*
function cloudSave() {
  if (!SB_ON || !sess) return;
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(() => (cloudTimer = null, cloudPush(stateNow()))
    .then(() => { cloudMsg = 'Đã lưu lúc ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }); drawAcct(); })
    .catch(e => { cloudMsg = 'Chưa lưu được lên tài khoản: ' + (e.status ? 'lỗi ' + e.status : e.message); drawAcct(); }), 1500);
}
function drawAcct() {
  const f = document.getElementById('acct');
  if (!SB_ON || !sess) { f.hidden = true; return; }
  f.hidden = false;
  // Sua boi Ngo Ba Hung - Ngay: 2026-11-16 (v46): trang thai luu, email, nut tren mot dong
  f.innerHTML = `<span class="msg" role="status">${esc(cloudMsg)}</span><span class="email">${esc(sess.email)}</span><button type="button" class="btn ghost" id="logout">Đăng xuất</button>`;
  //--- Ket thuc sua Ngo Ba Hung 2026-11-16 (v46) ---*
}
// v71 (Ngo Ba Hung 2026-12-03): bo bai Bao tieu (26) va Qua nha dieu hanh (28); doi so thu tu bai trong tien do cu
const BO_BAI = [26, 28], doiBai = i => BO_BAI.includes(i) ? -1 : i - BO_BAI.filter(b => b < i).length;
function chuyenTienDo(p) {
  if (p.bo2 || !p.seen) return p;
  const k = x => { const m = /^(\d+)(.*)$/.exec(x); if (!m) return x; const n = doiBai(+m[1]); return n < 0 ? null : n + m[2]; };
  const ob = (o, f) => Object.fromEntries(Object.entries(o || {}).map(([a, v]) => [f(a), v]).filter(([a]) => a !== null));
  return { ...p, seen: p.seen.map(x => x.includes('-') ? x : k(x)).filter(x => x !== null),
    mcqAns: ob(p.mcqAns, a => { const [l, q] = a.split('-'); const n = doiBai(+l); return n < 0 ? null : n + '-' + q; }),
    notes: ob(p.notes, a => /^\d{4}-/.test(a) ? a : k(a)), lesson: p.lesson === undefined ? 0 : Math.max(0, doiBai(p.lesson)), bo2: 1 };
}
// v106 (Ngo Ba Hung 2026-12-09): bo so doi sang nam 2026-2027 (TT99). Tien do cu luu theo 2024, 2025: doi khoa sang nam moi, khong mat tien do
function chuyenNam(p) {
  if (!p || p.nam99) return p;
  const s = JSON.stringify(p).replace(/"(2024|2025)(?=[-A-Za-z])/g, (m, y) => '"' + (+y + 2));
  const q = JSON.parse(s);
  if (q.year === 2024 || q.year === 2025) q.year += 2;
  q.nam99 = 1;
  return q;
}
function tachNam(p) {
  if (!p || p.tachNam) return p;
  const y0 = YEARS[0], moi = (o, ys) => Object.fromEntries(Object.entries(o || {}).flatMap(([k, v]) => /^\d{4}\|/.test(k) ? [[k, v]] : ys.map(y => [y + '|' + k, v])));
  return { ...p, tachNam: 1, quizV: moi(p.quizV, [y0]), calV: moi(p.calV, [y0]), pickAns: moi(p.pickAns, [y0]), icAns: moi(p.icAns, [y0]), mcqAns: moi(p.mcqAns, YEARS),
    quizDone: (p.quizDone || []).map(x => /^\d{4}\|/.test(x) ? x : y0 + '|' + x) };
}
// v109 (Ngo Ba Hung 2026-12-09): bo bai 29 'Luu chuyen tien te hop nhat' (chi so 28); doi so bai trong tien do da luu
const BO3 = 28, doiBai3 = i => i === BO3 ? -1 : i > BO3 ? i - 1 : i;
function chuyenBo3(p) {
  if (!p || p.bo3) return p;
  const k = x => { const m = /^(\d+)(.*)$/.exec(x); if (!m || /^\d{4}-/.test(x)) return x; const n = doiBai3(+m[1]); return n < 0 ? null : n + m[2]; };
  const ob = (o, f) => Object.fromEntries(Object.entries(o || {}).map(([a, v]) => [f(a), v]).filter(([a]) => a !== null));
  return { ...p, bo3: 1, seen: (p.seen || []).map(k).filter(x => x !== null),
    mcqAns: ob(p.mcqAns, a => { const m = /^(\d{4}\|)(\d+)(-.*)$/.exec(a); if (!m) return a; const n = doiBai3(+m[2]); return n < 0 ? null : m[1] + n + m[3]; }),
    notes: ob(p.notes, k), lesson: p.lesson === undefined ? 0 : Math.max(0, doiBai3(p.lesson) < 0 ? BO3 - 1 : doiBai3(p.lesson)) };
}
// v111 (Ngo Ba Hung 2026-12-09): bo 8 bai theo Phu luc 3 TT202 (chi so 33-40, cuoi danh sach); bo tien do cua cac bai do
const BO4 = 33;
function chuyenBo4(p) {
  if (!p || p.bo4) return p;
  const giu = x => { const m = /^(\d+)/.exec(x); return !m || /^\d{4}-/.test(x) || +m[1] < BO4; };
  const ob = (o, f) => Object.fromEntries(Object.entries(o || {}).filter(([a]) => f(a)));
  return { ...p, bo4: 1, seen: (p.seen || []).filter(giu), notes: ob(p.notes, giu),
    mcqAns: ob(p.mcqAns, a => { const m = /^\d{4}\|(\d+)-/.exec(a); return !m || +m[1] < BO4; }), lesson: p.lesson >= BO4 ? BO4 - 1 : p.lesson };
}
// v139 (Ngo Ba Hung 2026-12-22): bai 17 (chi so 16) bo 2 the 'dau tu nguoc' (thu tu 5), 'Quy khen thuong, phuc loi' (thu tu 7).
// Ghi chu cua hai the do chuyen vao ghi chu chung cua bai, khong de mat; ghi chu cac the sau lui theo.
function chuyenBo5(p) {
  if (!p || p.bo5) return p;
  const TEN = { 5: 'Công ty con đầu tư ngược công ty mẹ', 7: 'Quỹ khen thưởng, phúc lợi' }, moi = {}, bo = [];
  Object.entries(p.notes || {}).forEach(([k, v]) => {
    const m = /^16#(\d+)$/.exec(k), n = m ? +m[1] : -1;
    if (TEN[n]) { if (v) bo.push('[Phần đã bỏ: ' + TEN[n] + ']\n' + v); }
    else moi[n > 7 ? '16#' + (n - 2) : n === 6 ? '16#5' : k] = v;
  });
  if (bo.length) moi['16'] = [moi['16'], ...bo].filter(Boolean).join('\n\n');
  return { ...p, bo5: 1, notes: moi };
}
function applyState(p) {
  p = chuyenBo5(chuyenBo4(chuyenBo3(tachNam(chuyenNam(chuyenTienDo(p))))));
  seen.clear(); off.clear(); labOff.clear(); xoff.clear(); quizDone.clear();
  [pl1, calV, pickAns, icAns, quizV, mcqAns, notes].forEach(o => Object.keys(o).forEach(k => delete o[k]));
  chot = !!p.chot; year = 2026; lesson = 0;
  Object.assign(pl1, p.pl1 || {});
  (p.seen || []).forEach(x => seen.add(x));
  if (YEARS.includes(p.year) && (p.year === 2026 || moNam27())) year = p.year;
  if (LESSONS[p.lesson] && (p.lesson === 0 || moBai1())) lesson = p.lesson;
  (p.off || []).forEach(x => off.add(x));
  (p.labOff || []).forEach(x => labOff.add(x));
  (p.xoff || []).forEach(x => xoff.add(x));
  Object.assign(calV, p.calV || {});
  Object.assign(pickAns, p.pickAns || {});
  Object.assign(icAns, p.icAns || {});
  Object.assign(quizV, p.quizV || {});
  Object.assign(mcqAns, p.mcqAns || {});
  Object.assign(notes, p.notes || {});
  anGhi = !!p.anGhi; // v47 (Ngo Ba Hung)
  (p.quizDone || []).forEach(x => quizDone.add(x));
  return p.scroll || 0;
}
// Cong dang nhap (dang-nhap.js) goi ham nay sau khi dang nhap thanh cong
window.sauDangNhap = async () => {
  try {
    const data = await cloudPull();
    if (data) { applyState(data); saveOn = true; saveProgress(); cloudMsg = 'Đã tải tiến độ của tài khoản.'; }
    else { await cloudPush(stateNow()); cloudMsg = 'Đã đưa tiến độ trên máy này lên tài khoản.'; }
  } catch (e) { cloudMsg = 'Không tải được tiến độ của tài khoản.'; }
  drawAcct(); render(true);
};
document.addEventListener('click', async ev => {
  if (ev.target.id !== 'logout') return;
  clearTimeout(cloudTimer);
  try { await cloudPush(stateNow()); } catch (e) {}
  // Dang xuat thi xoa tien do tren may de nguoi sau dung chung may khong thay
  saveOn = false;
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  sess && fetch(SB_URL + '/auth/v1/logout', { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + sess.access_token } }).catch(() => {});
  dropSess();
  location.reload();
});
// v47 (Ngo Ba Hung): go xong cap nhat ngay chu "(da co)" va dau o dong tieu de ly thuyet
document.addEventListener('input', ev => {
  const k = ev.target.dataset.note;
  if (!k) return;
  notes[k] = ev.target.value;
  const d = ev.target.closest('.ghi-phan'), lt = d.parentElement.querySelector(':scope > summary > .co');
  d.querySelector('.co').textContent = coGhi(k);
  if (lt) lt.textContent = coGhiLT(k);
});
//--- Ket thuc sua Ngo Ba Hung 2026-11-11 (V36) ---*
function checkQuiz(t) {
  const id = t.dataset.quiz, fb = document.getElementById(id + '-fb');
  const raw = document.getElementById(id).value.replace(/[.\s]/g, '').replace(',', '.'); // v62: nhan phan thap phan sau dau phay
  const ok = raw !== '' && Math.abs(Number(raw) - Number(t.dataset.ans)) < 0.01 + 1e-9; // v74: chap nhan dap an lam tron 2 chu so thap phan (ke ca sai so cong don khi tinh tu so da lam tron)
  fb.className = 'fb ' + (ok ? 'ok' : 'no');
  fb.textContent = ok ? 'Đúng. ' + fb.dataset.explain : 'Chưa đúng. Cách tính: ' + fb.dataset.explain;
}
function restoreQuizzes() {
  document.querySelectorAll('[data-quiz]').forEach(t => {
    const id = t.dataset.quiz;
    if (quizV[kN(id)] !== undefined) document.getElementById(id).value = quizV[kN(id)];
    if (quizDone.has(kN(id))) checkQuiz(t);
  });
}
function saveProgress() {
  if (!saveOn) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(stateNow()));
  } catch (e) { saveOn = false; }
  cloudSave();
}
function loadProgress() {
  try {
    const p = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!p) return 0;
    return applyState(p);
  } catch (e) { return 0; }
}
// Sua boi Ngo Ba Hung - Ngay: 2026-11-16 (v46): nhom bai cho thanh ben; bai chua co ten nhom thuoc nhom cua bai truoc, bai dau la Co ban
function nhomBai() {
  const ds = [];
  LESSONS.forEach((l, i) => { if (!i || l.g) ds.push({ ten: l.g || 'Cơ bản', bai: [] }); ds[ds.length - 1].bai.push(i); });
  return ds;
}
const nhomMo = {};
// Chi ghi khi nguoi hoc bam vao ten nhom; nhom tu mo vi chua bai dang hoc thi khong ghi
document.addEventListener('click', ev => { const sm = ev.target.closest('.nhom > summary'); if (sm) nhomMo[sm.parentElement.dataset.nhom] = !sm.parentElement.open; });
document.addEventListener('toggle', ev => { if (ev.target.classList && ev.target.classList.contains('ly-thuyet')) ltMo = ev.target.open; }, true);
// Dien thoai: danh sach bai mo thanh tam phu tu nut "Bai N tren 37"
function dongNav(traVe) {
  const n = document.getElementById('nav'), mo = document.getElementById('nav-mo');
  if (!n.classList.contains('mo')) return;
  n.classList.remove('mo'); mo.setAttribute('aria-expanded', 'false');
  if (traVe) mo.focus();
}
document.getElementById('nav-mo').addEventListener('click', () => {
  const n = document.getElementById('nav'), mo = document.getElementById('nav-mo');
  if (n.classList.contains('mo')) return dongNav();
  n.classList.add('mo'); mo.setAttribute('aria-expanded', 'true');
  const c = n.querySelector('[aria-current=true]'); c.scrollIntoView({ block: 'center' }); c.focus();
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') dongNav(true); });
//--- Ket thuc sua Ngo Ba Hung 2026-11-16 (v46) ---*
// Sua boi Ngo Ba Hung - Ngay: 2026-11-17 (v48): bam bai hoac nam dang khoa thi bao can hoc phan nao truoc, kem nut di toi
function baoKhoa(nd, l) {
  dongNav();
  const cu = document.querySelector('#main .bao-khoa'); if (cu) cu.remove();
  const nut = l !== undefined && l !== lesson ? `<button type="button" class="btn" data-l="${l}">Đến bài ${l + 1}: ${LESSONS[l].t}</button>` : '';
  document.querySelector('#main .bai-dau').insertAdjacentHTML('afterend', `<div class="bao-khoa" role="alert"><p>🔒 ${nd}</p>${nut}</div>`);
  document.querySelector('#main .bao-khoa').scrollIntoView({ block: 'center' });
}
// v67 (Ngo Ba Hung 2026-12-03): mo bai theo thu tu, bai i chi mo khi bai i-1 hoan thanh (dung het trac nghiem)
const moBai = i => !i || laAdmin() || xongBai(i - 1);
const khoaBai = i => {
  if (pl1Done()) {
    const dau = LESSONS.findIndex((l, k) => k < i && !xongBai(k));
    return baoKhoa(`Bài ${i + 1} đang khóa. Các bài mở theo thứ tự: hoàn thành bài ${dau + 1} "${LESSONS[dau].t}" (học bài và trả lời đúng hết câu trắc nghiệm${dau < 11 && year === 2027 ? ' năm 2027' : ''}) để mở bài tiếp theo.`, dau);
  }
  const con = plKeys().filter(e => pl1[e] !== plRight(e)).length;
  baoKhoa(`Bài ${i + 1} đang khóa. Hoàn thành bài 1 "${LESSONS[0].t}" trước: phân loại đúng hết ${plKeys().length} công ty (còn ${con} công ty chưa đúng) để mở các bài từ bài 2 trở đi.`, 0);
};
const khoaNam = () => {
  const b = LESSONS.findIndex(l => l.t === BASIC_LAST);
  baoKhoa(`Năm 2027 đang khóa. Học hết phần năm 2026 đến bài ${b + 1} "${BASIC_LAST}", rồi bấm "Chốt số 2026" ở cuối bài đó để mở năm 2027.`, b);
};
//--- Ket thuc sua Ngo Ba Hung 2026-11-17 (v48) ---*
// v136 (Ngo Ba Hung 2026-12-22): to noi cau can chu y. Khoa: ten bai > phan dau cua cau (li, p) co san trong bai
const CHU_Y = {
  'Tập đoàn mẫu': ['Phân loại xét trên toàn tập đoàn', 'NCI tính theo sở hữu, không theo biểu quyết'],
  'Cộng ngang': ['Công ty con được cộng 100% số liệu', 'Số cộng ngang chưa phải số hợp nhất', 'Số tổng năm 2027 đã gồm phần mang sang'],
  'Đầu tư và LTTM': ['Số loại trừ chỉ lấy vốn chủ tại ngày mua', 'So tổn thất với mức phân bổ, không cộng hai số'],
  'Hàng tồn kho nội bộ': ['Bán lỗ, giá trị thuần nhỏ hơn giá gốc bên bán', 'Bên bán vẫn giữ doanh thu và lãi, lỗ trên sổ riêng', 'Năm sau hàng vẫn chưa bán ra ngoài'],
  'Công nợ và vay nội bộ': ['Công nợ với bên ngoài tập đoàn: mỗi đơn vị', 'Không được bù trừ cho khớp khi chưa rõ nguyên nhân', 'Mỗi cặp đối chiếu và loại trừ riêng', 'Không lấy 200 phải thu của Cát Tường'],
  'Ma trận công nợ': ['Tổng phải thu nội bộ bằng tổng phải trả nội bộ', 'Chưa rõ nguyên nhân thì không được'],
  'Cổ tức nội bộ': ['Phần cổ tức con trả cho cổ đông không kiểm soát', 'Quyết định trước 31/12 nhưng ngày đăng ký', 'Mẹ ghi sớm cổ tức công bố sau 31/12'],
  'Cổ đông không kiểm soát': ['NCI tính theo tỷ lệ lợi ích', 'Phần lãi của NCI tính trên lãi của con đã điều chỉnh', 'Nếu quên điều chỉnh'],
  'Công ty liên kết': ['Chỉ năm mua: ghi khoản đầu tư', 'Khi có quyền nhận cổ tức: giảm', 'Khi mua bán có lãi với liên kết', 'LK không phải tài khoản'],
  'Thực hành bảng hợp nhất': ['Mỗi bút toán điều chỉnh chỉ ghi trên bảng hợp nhất', 'Năm sau phải lập lại các bút toán'],
  'Báo cáo hợp nhất': ['Vốn chủ sở hữu và lợi nhuận sau thuế đều tách', 'Số tổng năm 2027 đã gồm phần mang sang'],
  'Phạm vi và tỷ lệ': ['Tỷ lệ biểu quyết là bước đầu', 'Đại An kiểm soát Cát Tường nên quyết định cả 30%', 'Khi nào dừng hợp nhất công ty con'],
  'Tính tỷ lệ và phân loại lại': ['Xét bằng biểu quyết, không xét bằng lợi ích', 'Nếu đơn vị đã ghi liên kết theo vốn chủ', 'Nếu khoản đầu tư đổi loại vì mua thêm'],
  'Bảng tách chênh lệch đầu tư': ['Số loại trừ được cố định tại ngày mua', 'Mỗi năm phải so chênh lệch khác'],
  'Make up và Revert': ['Đơn vị còn ghi giá gốc thì không có gì để Revert', 'Revert chỉ dùng khi hai cấp phân loại khác nhau', 'Khi Make up, chỉ ghi giảm khoản đầu tư đến 0'],
  'Mua rẻ và mua nhiều lần': ['Trước khi ghi lãi mua rẻ phải xem lại', 'Khi đạt kiểm soát qua nhiều lần mua'],
  'Vốn công ty con biến động': ['Không tạo lợi thế thương mại mới', 'Tỷ lệ tính theo số cổ phần, không theo số tiền'],
  'Đổi trạng thái': ['Bán bớt mà vẫn kiểm soát: lãi, lỗ vào', 'Bán đến mức mất kiểm soát'],
  'Chuyển giao trong tập đoàn': ['Số hợp nhất về bản chất không đổi', 'LTTM: phần phát sinh thêm trên báo cáo của cấp 1'],
  'Sáp nhập công ty con': ['Là hoạt động kinh doanh và dưới kiểm soát chung', 'Sau khi nhận bàn giao tài sản thuần'],
  'Thu chi khác chỉ tiêu': ['Vấn đề: bên mua có thể ghi giao dịch', 'Phần bên mua đã đưa vào tài sản'],
  'Dự phòng nội bộ': ['Dự phòng đã được trừ khi tính thuế', 'Khoản đó thuộc KQKD năm trước', 'Dự phòng phải thu mà con nợ là liên doanh'],
  'Hàng thành TSCĐ, góp vốn, dự phòng hàng': ['Khấu hao trên phần lãi đã loại cũng phải giảm', 'Công ty con là bên bán: phần lãi chưa', 'Đã khấu hao hết mà còn dùng', 'Bán lỗ: chỉ loại khi khoản lỗ thu hồi được'],
  'Ngân hàng thành viên': ['Xem khách hàng có thuộc tập đoàn không', 'Với khoản phải loại, loại đủ ba thứ'],
  'Công trình và tài sản nội bộ': ['Nhà thầu lỗ: giữ khoản lỗ', 'Lãi của nhà thầu nằm trong giá trị công trình'],
  'Chuyển đổi ngoại tệ': ['Tài sản thuần mẹ nắm giữ tại ngày mua', 'Không dùng tỷ giá bình quân hay tỷ giá cuối kỳ', 'Hoàng Mai không có lỗ tương ứng để loại'],
  'Chuẩn hóa số liệu': ['Khác kỳ kế toán thì lập thêm báo cáo', 'Không đưa được về chính sách chung'],
  'Khép sổ': ['Kiểm tra sau loại trừ', 'Còn số dư nghĩa là còn giao dịch chưa loại'],
  'Thuyết minh và bên liên quan': ['Giao dịch với liên doanh, liên kết không bị loại', 'Quan hệ có kiểm soát phải trình bày'],
  'Thay đổi theo TT99': ['TT99 không thay TT202', 'Đổi mã trong bút toán cuốn chiếu'],
  'Hợp nhất mở rộng': ['Chỉ có bút toán, không có cột'],
  'Từ cộng ngang đến hợp nhất': ['Lợi nhuận của chủ sở hữu công ty mẹ =', 'Lãi năm trước ghi qua 421'],
  'Bắt lỗi bảng hợp nhất': ['Kiểm tra các tài khoản nội bộ đã về 0', 'Kiểm tra số đầu kỳ đã khớp'],
};
function ganChuY(main) {
  const ds = CHU_Y[LESSONS[lesson].t] || [];
  if (ds.length) main.querySelectorAll('li, p').forEach(x => { const s = x.textContent.trim(); if (ds.some(d => s.startsWith(d))) { x.classList.add('chu-y'); x.insertAdjacentHTML('afterbegin', '<span class="chu-y-n">Chú ý</span> '); } });
}
function render(focus) {
  document.getElementById('years').innerHTML = YEARS.map(y => `<button type="button" data-y="${y}" aria-pressed="${y === year}" ${y === 2027 && !moNam27() ? 'aria-disabled="true" title="Chốt số 2026 ở bài Báo cáo hợp nhất để mở năm 2027"' : ''}>${y === 2027 && !moNam27() ? '2027<span class="nam-khoa"> (chưa mở)</span>' : y}</button>`).join(''); // v46 (Ngo Ba Hung): dien thoai an chu "(chua mo)" de khong tran
  // Sua boi Ngo Ba Hung - Ngay: 2026-11-16 (v46): thanh ben chia nhom gap duoc, dau da hoc, thanh tien do; dau bai co vi tri va ten bai
  seen.add(seenKey(lesson, year));
  const need = needKeys(), xong = need.filter(k => seen.has(k)).length;
  const nhom = nhomBai(), cua = nhom.find(g => g.bai.includes(lesson));
  const nutBai = i => {
    const khoa = !moBai(i), da = seen.has(seenKey(i, year)), dang = i === lesson;
    const dau = khoa ? '🔒<span class="an">đang khóa</span>' : dang ? '●<span class="an">đang mở</span>' : da ? '✓<span class="an">đã học</span>' : '';
    return `<button type="button" data-l="${i}" aria-current="${dang}"${khoa ? ` class="locked" aria-disabled="true" title="Hoàn thành bài ${i} để mở"` : ''}><span class="dau" aria-hidden="${!dau}">${dau}</span><span>${i + 1}. ${LESSONS[i].t}${!i || i > basicEnd() || BAI_FINAL(i) ? '' : '<small class="rieng">tình huống riêng, không vào final</small>'}</span></button>`;
  };
  document.getElementById('nav').innerHTML = `<div class="tien-do"><p>Tiến độ <span>${xong}/${need.length}</span></p><div class="vach" role="progressbar" aria-label="Tiến độ học" aria-valuemin="0" aria-valuemax="${need.length}" aria-valuenow="${xong}"><i style="width:${need.length ? xong / need.length * 100 : 0}%"></i></div></div>`
    + nhom.map((g, gi) => (gi === 0 ? '<p class="nav-phan">Ảnh hưởng BS, PL final</p>' : gi === 1 ? '<p class="nav-phan nc">Nâng cao – không ảnh hưởng BS, PL final</p>' : '') + `<details class="nhom" data-nhom="${g.ten}" ${g === cua || nhomMo[g.ten] ? 'open' : ''}><summary><span class="ten">${g.ten}</span><span class="so">${g.bai.filter(i => seen.has(seenKey(i, year))).length}/${g.bai.length}</span></summary>${g.bai.map(nutBai).join('')}</details>`).join('')
    + `<p class="saved">${sess ? 'Tiến độ lưu theo tài khoản.' : 'Tiến độ tự lưu trên trình duyệt này.'}</p><button type="button" id="reset">Xóa tiến độ đã lưu</button>`;
  const mo = document.getElementById('nav-mo');
  mo.innerHTML = `<span>Bài ${lesson + 1} trên ${LESSONS.length}: ${LESSONS[lesson].t}</span><span aria-hidden="true">▾</span>`;
  dongNav();
  const main = document.getElementById('main');
  main.innerHTML = `<header class="bai-dau"><p class="bai-vi">Bài ${lesson + 1} trên ${LESSONS.length} · ${cua.ten}</p><h2 class="bai-ten">${LESSONS[lesson].t}</h2><p class="bai-final ${BAI_FINAL(lesson) ? 'co' : 'khong'}">${BAI_FINAL(lesson) ? 'Ảnh hưởng BS, PL final: bút toán của bài đi vào bảng hợp nhất final, trừ phần có nhãn "Ví dụ riêng"' : 'Không ảnh hưởng BS, PL final: tình huống riêng để luyện, số không đi vào bảng hợp nhất final'}</p><button type="button" class="btn ghost nut-ghi" id="an-ghi" aria-pressed="${anGhi}">${anGhi ? '📝 Hiện ghi chú' : '📝 Ẩn ghi chú'}</button></header>` /* v131 2026-12-22 (Ngo Ba Hung): bo link slide tung bai */ + yearBanner() + lyThuyet() + LESSONS[lesson].r() + mcqHtml() + noteHtml() + (lesson === LESSONS.length - 1 ? excelBox().replace('class="card"', 'class="card" data-ghi="5"') : '') /* v135 (Ngo Ba Hung): bai 33 bo trac nghiem, giu khoa ghi chu cu #5 */ + `<div class="pager">
    <button class="btn ghost" data-l="${lesson - 1}" ${lesson ? '' : 'hidden'}>← Bài trước</button>
    <button class="btn" data-l="${lesson + 1}" ${lesson < LESSONS.length - 1 ? '' : 'hidden'} ${!moBai(lesson + 1) ? 'disabled' : ''}>${lesson === 0 && !moBai1() ? 'Phân loại đúng hết để sang bài sau' : !moBai(lesson + 1) ? 'Trả lời đúng hết trắc nghiệm để sang bài sau' : 'Bài sau →'}</button></div>`;
  // v46 (Ngo Ba Hung): the dau bai co tieu de trung ten bai thi an, tranh hai tieu de giong nhau
  const h2Dau = main.querySelector('.card > h2');
  if (h2Dau && h2Dau.textContent.trim() === LESSONS[lesson].t) h2Dau.hidden = true;
  ganChuY(main); // v136 (Ngo Ba Hung)
  wpDauBai(main); // v56 (Ngo Ba Hung)
  lkDauBai(main); // v63 (Ngo Ba Hung)
  ganGhiPhan(main); main.classList.toggle('an-ghi', anGhi); // v47 (Ngo Ba Hung)
  ganGhim(); // v50 (Ngo Ba Hung)
  ganNguon(); // v118 (Ngo Ba Hung 2026-12-14): nut Nguon so lieu, sau ganGhim de khong lan vao ten phan
  renderSheet();
  restoreQuizzes();
  document.querySelector('#nav [aria-current=true]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
  //--- Ket thuc sua Ngo Ba Hung 2026-11-16 (v46) ---*
  if (focus) { main.focus({ preventScroll: true }); window.scrollTo(0, 0); }
}
document.addEventListener('click', ev => {
  const t = ev.target.closest('button');
  if (!t) return;
  if (t.dataset.xem) return xemWp(t.dataset.xem, t.dataset.bt, { tab: t.dataset.tabMo, tk: t.dataset.tk, nam: t.dataset.nam });
  if (t.nguon) return xemNguon(t); // v118 (Ngo Ba Hung): nguon so lieu tung phan // v57 (Ngo Ba Hung)
  if (t.dataset.xall) {
    xoff.clear();
    if (t.dataset.xall === 'off') XT.en.forEach(e => xoff.add(e.id));
    document.querySelectorAll('[data-x]').forEach(c => { c.checked = !xoff.has(c.dataset.x); });
    document.getElementById('xsheet').innerHTML = xSheet();
    return;
  }
  if (t.dataset.ictk !== undefined) { icTk = t.dataset.ictk; const y = scrollY; render(); scrollTo(0, y); return; } // v70
  if (t.dataset.ic) { icPick = t.dataset.ic; document.querySelectorAll('[data-ic]').forEach(b => b.setAttribute('aria-pressed', b === t)); document.getElementById('ic-detail').innerHTML = icDetail(); }
  else if (t.id === 'an-ghi') { anGhi = !anGhi; render(); } // v47 (Ngo Ba Hung): an/hien ghi chu, luu cung tien do
  else if (t.dataset.chot) { chot = true; year = 2027; lesson = LESSONS.findIndex(l => l.t === 'Cộng ngang'); render(true); }
  else if (t.dataset.y) { if (t.getAttribute('aria-disabled') === 'true') return khoaNam(); year = +t.dataset.y; render(); } // v48 (Ngo Ba Hung)
  else if (t.dataset.pl) { pl1[t.dataset.pl] = t.dataset.plo; render(); saveProgress(); }
  else if (t.dataset.lk !== undefined) { if (t.getAttribute('aria-disabled') === 'true') { t.closest('.lk-dau').querySelector('.lk-tb').textContent = t.title + '.'; return; } if (!moBai(+t.dataset.lk)) return khoaBai(+t.dataset.lk); lesson = +t.dataset.lk; render(true); } // v63 (Ngo Ba Hung)
  else if (t.dataset.l !== undefined) { if (!moBai(+t.dataset.l)) return khoaBai(+t.dataset.l); lesson = +t.dataset.l; render(true); }
  else if (t.dataset.all) { entries().forEach(e => t.dataset.all === 'off' ? off.add(year + e.id) : off.delete(year + e.id)); render(); }
  else if (t.dataset.quiz) {
    quizDone.add(kN(t.dataset.quiz));
    checkQuiz(t);
  }
});
document.addEventListener('input', ev => {
  const k = ev.target.dataset.cal;
  if (!k) return;
  (calV[kN(k)] = calV[kN(k)] || {})[ev.target.dataset.ci] = Number(ev.target.value) || 0;
  document.getElementById('cal-' + k).innerHTML = calcOut(k);
});
document.addEventListener('change', ev => {
  if (ev.target.dataset.cal) return;
  if (ev.target.dataset.lab) {
    const k = ev.target.dataset.lab, id = k + ev.target.dataset.lid;
    ev.target.checked ? labOff.delete(id) : labOff.add(id);
    document.getElementById('lab-' + k).innerHTML = labSheet(k);
    return;
  }
  if (ev.target.dataset.x) {
    ev.target.checked ? xoff.delete(ev.target.dataset.x) : xoff.add(ev.target.dataset.x);
    document.getElementById('xsheet').innerHTML = xSheet();
    return;
  }
  if (ev.target.dataset.pick !== undefined) {
    const i = ev.target.dataset.pick, v = Number(ev.target.value);
    pickAns[kN(i)] = v;
    document.getElementById('pick-' + i).textContent = v < 0 ? '' : v === Number(ev.target.dataset.pa) ? '✓' : '✗';
    return;
  }
  if (ev.target.dataset.ica !== undefined) {
    const id = ev.target.dataset.ica, p = IC.find(x => x.id === id);
    icAns[kN(id)] = ev.target.value;
    document.getElementById('ica-' + id).innerHTML = icPhanHoi(p);
    return;
  }
  const id = ev.target.dataset.e;
  if (!id) return;
  ev.target.checked ? off.delete(year + id) : off.add(year + id);
  renderSheet();
});
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-mcq]');
  if (!b) return;
  const id = b.dataset.mcq, q = MCQ[LESSONS[lesson].t][+id.split('-')[1]];
  mcqAns[kN(id)] = +b.dataset.o;
  document.getElementById('mcq-' + id).outerHTML = mcqOne(id, q);
  const m = document.getElementById('main'), lk = m.querySelector('.lk-dau'); if (lk) { lk.remove(); lkDauBai(m); } // v66: cap nhat khoa lien ket sau khi tra loi
  if (xongBai(lesson)) { const y = scrollY; render(); scrollTo(0, y); } // v67: vua hoan thanh thi mo bai sau tren thanh ben va nut Bai sau
});
document.addEventListener('click', ev => {
  if (ev.target.id === 'reset') {
    if (!confirm(sess ? 'Xóa toàn bộ tiến độ và ghi chú của tài khoản này?' : 'Xóa toàn bộ tiến độ đã lưu trên trình duyệt này?')) return;
    saveOn = false;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    if (sess) { clearTimeout(cloudTimer); cloudTimer = null; /* v60 (Ngo Ba Hung 2026-12-03): truoc day cloudTimer van con nen luc tai lai trang, pagehide day trang thai cu len de lai tien do vua xoa */ cloudPush({}).finally(() => location.reload()); return; }
    location.reload();
    return;
  }
  saveProgress();
});
document.addEventListener('input', ev => {
  if (document.querySelector(`[data-quiz="${ev.target.id}"]`)) quizV[kN(ev.target.id)] = ev.target.value;
  saveProgress();
});
document.addEventListener('change', saveProgress);
window.addEventListener('scroll', () => { clearTimeout(scrollTimer); scrollTimer = setTimeout(saveProgress, 300); }, { passive: true });
document.getElementById('notice').textContent = D.ghi_chu.replace(/^SỐ LIỆU GIẢ LẬP/, 'Số liệu giả lập'); // v46 (Ngo Ba Hung): bo viet hoa toan bo
const savedScroll = loadProgress();
drawAcct();
render();
window.scrollTo(0, savedScroll);
if (SB_ON && sess) cloudPull().then(d => { if (d) { applyState(d); saveOn = true; saveProgress(); render(); } }).catch(e => { cloudMsg = e.message.length > 120 ? 'Không tải được tiến độ của tài khoản.' : e.message; drawAcct(); });