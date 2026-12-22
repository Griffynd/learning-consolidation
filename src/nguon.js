// Nut "Nguon so lieu": cho biet moi so trong bai lay tu dau (gia dinh, bo so mau co tren WP, tinh ra, quy dinh)
// Tao boi: Ngo Ba Hung - Ngay: 2026-12-14 (v118)
// Nhan loai nguon: g = gia dinh cua tinh huong; b = bo so mau (gia lap, co tren BCTC rieng va WP); t = tinh ra; q = quy dinh
const N_LOAI = { g: ['gia', 'Giả định'], b: ['mau', 'Bộ số mẫu (giả lập)'], t: ['tinh-ra', 'Tính ra'], q: ['luat', 'Quy định'] };
const N_WPTK = { 111: '23100', '1121TV': '23100', 113: '23100', 131: '23200', 138: '23300', 156: '23400', '1283NB': '24400', '1283KH': '24400', 211: '23600', 214: '23600', 221: '23700', 222: '23700', 228: '23700', 243: '26400', 279: '23700', 331: '24100', 338: '23300', 3334: '24100', 341: '24400', '341NB': '24400', '341TV': '24400', '311TG': '24400', 411: '25100', 421: '25100', 429: '23700', 511: '26010', 515: '26300', 632: '26010', 635: '26300', 642: '26010', LK: '23700', 821: '26400', NCI: '23700' };
let nNam = 2026; // nam cua khung dang mo (bai Khep so luon dung 2026)
const nNhan = k => `<span class="n-nhan n-${N_LOAI[k][0]}">${N_LOAI[k][1]}</span>`;
// Nut mo WP ngay tren khung nguon: tab = sheet can mo, tk = cac tai khoan to dam, bt = so but toan to dam, nam = ky cua WP
const nWp = (ma, { tab = '', tk = '', bt = '', nam = nNam } = {}) => `<button type="button" class="wp" data-xem="${ma}" data-bt="${bt}" data-tab-mo="${tab}" data-tk="${tk}" data-nam="${nam}" title="Xem WP ${ma} số kỳ ${nam}">WP ${ma}${nam !== year ? ' năm ' + nam : ''}</button>`;
const nTk = tk => nWp(N_WPTK[tk], { tab: 'Summary', tk });
const nBang = (dau, dong, cong, lop = '') => `<div class="scroll"><table class="n-bang ${lop}"><thead><tr>${dau.map((h, i) => `<th class="${dong.some(r => typeof r[i] === 'number') ? '' : 'l'}">${h}</th>`).join('')}</tr></thead><tbody>${dong.map((r, i) => `<tr${cong && i === dong.length - 1 ? ' class="total"' : ''}>${r.map(c => typeof c === 'number' ? `<td>${fmt(c)}</td>` : `<td class="l">${c ?? ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
// Dong nguon: [loai, so lieu, nguon hoac cach tinh, nut WP]
const nNguon = ds => nBang(['Số liệu', 'Loại', 'Lấy từ đâu, tính thế nào'], ds.filter(Boolean).map(([k, so, tu, wp]) => [so, nNhan(k), tu + (wp ? ' ' + wp : '')]), false, 'n-ba');
const nGap = (ten, nd, mo) => `<details class="n-tach"${mo ? ' open' : ''}><summary>${ten}</summary>${nd}</details>`;
const nTb = (e, tks, y = nNam) => tks.reduce((s, a) => s + (D.tb[y][e][a] || 0), 0);
const nNet = (b, tks) => b.dong.filter(l => tks.includes(l.tk)).reduce((s, l) => s + l.no - l.co, 0);
const nPL = D.tai_khoan.filter(a => a.nhom === 'PL').map(a => a.ma);
// Tach mot chi tieu: so tung don vi + tung but toan = so hop nhat. dau = -1 de so du Co hien so duong
function nTachSo(tks, dau = 1, y = nNam) {
  const dv = CONSOL.map(e => [e, dau * nTb(e, tks, y)]).filter(([, v]) => Math.abs(v) > 1e-6), cn = dv.reduce((s, [, v]) => s + v, 0);
  const bt = D.but_toan_hop_nhat[y].map(b => [b, dau * nNet(b, tks)]).filter(([, v]) => Math.abs(v) > 1e-6);
  return { dv, cn, bt, hn: cn + bt.reduce((s, [, v]) => s + v, 0) };
}
function nTach(ten, tks, dau = 1, mo = false, y = nNam) {
  const x = nTachSo(tks, dau, y), tk = tks.length > 4 ? 'các tài khoản kết quả kinh doanh' : tks.join(', ');
  const ma = [...new Set(tks.map(a => N_WPTK[a]))], wp = ma.length > 2 ? nWp('RPT-001', { tab: 'Input Data', tk: tks.join(','), nam: y }) : ma.map(m => nWp(m, { tab: 'Summary', tk: tks.filter(a => N_WPTK[a] === m).join(','), nam: y })).join(' ');
  return nGap(`${ten}: <b>${fmt(x.hn)}</b>`, nBang(['Thành phần', 'Số tiền', 'Nguồn'], [
    ...x.dv.map(([e, v]) => [short(e), v, `${nNhan('b')} BCTC riêng ${y}, ${/^\d/.test(tk) ? 'TK ' : ''}${tk}`]),
    ['<b>Cộng ngang</b>', x.cn, `${nNhan('t')} Cột Preliminary ${wp}`],
    ...x.bt.map(([b, v]) => [`${b.id}. ${b.tieu_de}`, v, `${nNhan('t')} Bút toán hợp nhất ${nWp(b.wp, { bt: b.id, tab: 'AJE', nam: y })}`]),
    ['Số hợp nhất', x.hn, 'Cột Final']], true), mo);
}
// Lai nam nay tach theo tai khoan
function nTachLai(mo, y = nNam) {
  const r = nPL.map(a => [a, nTachSo([a], -1, y)]).filter(([, x]) => Math.abs(x.cn) + Math.abs(x.hn) > 1e-6);
  const cong = k => r.reduce((s, [, x]) => s + x[k], 0);
  return nGap(`Lãi năm ${y}: <b>${fmt(cong('hn'))}</b>`, '<p>Thu nhập ghi số dương, chi phí ghi trong ngoặc.</p>' + nBang(['Tài khoản', 'Cộng ngang', 'Bút toán', 'Hợp nhất', 'Nguồn'], [
    ...r.map(([a, x]) => [`${a} – ${accName[a]}`, x.cn, x.hn - x.cn, x.hn, nWp(N_WPTK[a], { tab: 'Summary', tk: a, nam: y })]), ['Cộng', cong('cn'), cong('hn') - cong('cn'), cong('hn'), nWp('RPT-001', { tab: 'Input Data', tk: nPL.join(','), nam: y })]], true), mo);
}
// So du 421 tren so tung don vi = dau ky - co tuc chia trong nam
const nDau421 = (e, y) => y === YEARS[0] ? -(D.so_du_ngay_mua[e]['421'] || 0) : -D.tb[y - 1][e]['421'] + D.lnst[y - 1][e];
function n421DonVi(y = nNam) {
  const r = CONSOL.map(e => [short(e), nDau421(e, y), -(D.co_tuc[y][e] || 0), -D.tb[y][e]['421']]).filter(x => x.slice(1).some(v => Math.abs(v) > 1e-6));
  return nGap(`Số dư Có 421 trên sổ từng đơn vị năm ${y}`, nBang(['Đơn vị', y === YEARS[0] ? 'Ngày mua 31/12/2025' : 'Đầu kỳ ' + y, 'Cổ tức đã chia', 'Số dư 421'], [...r, ['Cộng', ...[1, 2, 3].map(i => r.reduce((s, x) => s + x[i], 0))]], true)
    + `<p>${nNhan('b')} ${y === YEARS[0] ? 'Số ngày mua và cổ tức là số giả lập của bộ số mẫu.' : 'Đầu kỳ = số dư 421 năm trước + lợi nhuận sau thuế năm trước. Cổ tức là số giả lập của bộ số mẫu.'} Lãi năm nay chưa kết chuyển vào 421, vẫn nằm ở các tài khoản kết quả kinh doanh.</p>`);
}
const nGocLTTM = () => Object.values(D.loi_the_thuong_mai).reduce((s, g) => s + g.lttm, 0);
// Tung but toan lay so o dau. Tra ve [cau giai thich, cac so tien tinh lai de kiem tra]
function nBt(b, y = nNam) {
  const [g, p] = b.id.split('.'), n = soVN, c = D.ic[y], tr = laiChuaTH(y - 1), nh = D.ngan_hang, gui = nh.tien_gui[y], vay = nh.cho_vay[y], k = y - 1;
  const con = { E01: 'A', E02: 'B', E03: p || 'C', E12: 'A', E13: 'B', E14: p || 'C' }[g], lk = p || 'D', L = D.lien_ket[lk];
  if (g === 'E00') { const v = b.dong[0].no; return [`${nNhan('b')} Giá trị đang ghi ở 228 trên sổ riêng của đơn vị nắm: ${n(v)}. Chỉ chuyển tài khoản, không đổi số.`, [v]]; }
  if (/^E0[123]$/.test(g)) { const x = D.loi_the_thuong_mai[con], s = D.so_du_ngay_mua[con], me = x.ty_le * x.tai_san_thuan, T = pcVN(x.ty_le), v411 = -(s['411'] || 0), v421 = -(s['421'] || 0);
    if (x.nci_trung_gian) { const [a, b] = D.so_huu[con].ben_giu.map(h => h.gia_tri); return [`${nNhan('b')} Vốn góp ${n(v411)}: số dư ngày mua của ${short(con)}. Giá gốc ${n(a)} ở Đại An, ${n(b)} ở Phú Gia: sổ riêng từng bên.<br>${nNhan('t')} LTTM = (${n(a)} + 96% × ${n(b)}) − 57,8% × ${n(x.tai_san_thuan)} = ${n(x.lttm)}. NCI = 42,2% × ${n(x.tai_san_thuan)} − 4% × ${n(b)} = ${n(x.nci)}.<br>${nNhan('q')} TT202 Điều 42, 45.`, [v411, v421, x.gia_goc, x.lttm, x.nci]]; }
    return [`${nNhan('b')} Vốn góp ${n(v411)}${v421 ? ` và 421 ${n(v421)}` : ''}: số dư ngày mua của ${short(con)}. Giá gốc ${n(x.gia_goc)}: sổ riêng bên đầu tư.<br>${nNhan('t')} LTTM = ${n(x.gia_goc)} − ${T} × ${n(x.tai_san_thuan)} = ${n(x.lttm)}. NCI = ${pcVN(1 - x.ty_le)} × ${n(x.tai_san_thuan)} = ${n(x.tai_san_thuan - me)}.`, [v411, v421, x.gia_goc, x.lttm, x.tai_san_thuan - me]]; }
  if (g === 'E04') return [`${nNhan('t')} Tổng LTTM gốc ${n(nGocLTTM())} / 10 năm = ${n(nGocLTTM() / 10)}. ${nNhan('g')} Thời gian 10 năm là mức bài chọn, bằng mức tối đa của TT202.`, [nGocLTTM() / 10]];
  if (g === 'E04a') return [`${nNhan('t')} Số E04 đã ghi năm ${k}: ${n(nGocLTTM() / 10)}.`, [nGocLTTM() / 10 * (k - 2025)]];
  if (g === 'E05') return [`${nNhan('b')} Doanh thu Cát Tường bán cho Đại An năm ${y}: ${n(c.sales)}.`, [c.sales]];
  if (g === 'E06a') return [`${nNhan('t')} Số E07 năm ${k}: ${n(tr.truoc)}.`, [tr.truoc]];
  if (g === 'E06b') return [`${nNhan('t')} Số E08 năm ${k}: ${n(tr.thue)}.`, [tr.thue]];
  if (g === 'E07') return [`${nNhan('t')} Hàng nội bộ còn tồn ${n(c.held_close)} × biên lãi 20% = ${n(c.held_close * .2)}. ${nNhan('b')} Số hàng tồn và biên lãi.`, [c.held_close * .2]];
  if (g === 'E08') return [`${nNhan('t')} Lãi chưa thực hiện ${n(c.held_close * .2)} × thuế suất 20% = ${n(c.held_close * .04)}. ${nNhan('g')} Thuế suất 20%.`, [c.held_close * .04]];
  const cn = D.cong_no_noi_bo[y];
  if (g === 'E09') return [`${nNhan('b')} Số hai bên đã khớp: ${cn.chi_tiet.map(x => `${x.tk} là ${n(Math.min(x.phai_thu, x.phai_tra))}`).join(', ')}.`, cn.chi_tiet.map(x => Math.min(x.phai_thu, x.phai_tra))];
  if (g === 'E09a') return [`${nNhan('t')} Phải thu ${n(cn.chi_tiet[0].phai_thu)} − phải trả ${n(cn.chi_tiet[0].phai_tra)} = ${n(cn.chenh_lech)}. ${nNhan('g')} Tình huống tiền đang chuyển.`, [cn.chenh_lech]];
  if (g === 'E10') return [`${nNhan('b')} Đại An cho Cát Tường vay ${n(D.vay_nb)}.`, [D.vay_nb]];
  if (g === 'E11') return [`${nNhan('b')} Lãi vay trong năm ${n(D.lai_vay_nb)}, hai bên ghi bằng nhau.`, [D.lai_vay_nb]];
  if (/^E1[234]$/.test(g)) { const ct = D.co_tuc[y][con], tl = tlTapDoan(con), nci = ct * (1 - tl); return [`${nNhan('b')} ${short(con)} chia cổ tức ${n(ct)}.<br>${nNhan('t')} Phần tập đoàn ${pcVN(tl)} = ${n(ct * tl)}${nci > 1e-6 ? `; phần NCI ${pcVN(1 - tl)} = ${n(nci)}` : ''}.`, [ct, ct * tl, nci]]; }
  const tongNci = q => Object.values(D.nci_chi_tiet[q]).reduce((s, v) => s + v, 0);
  if (g === 'E15') return [`${nNhan('t')} Cộng phần NCI trong lãi của ${Object.keys(D.nci_chi_tiet[y]).length} công ty con = ${n(tongNci(y))}. Cách tính từng công ty ở phần Số liệu từng công ty con, bài Cổ đông không kiểm soát.`, [tongNci(y)]];
  if (g === 'E15a') return [`${nNhan('t')} Số E15 năm ${k}: ${n(tongNci(k))}.`, [tongNci(k)]];
  if (g === 'E16') return [`${nNhan('b')} ${short(lk)} lãi sau thuế ${n(L.lntt[y])}.<br>${nNhan('t')} ${pcVN(L.ty_le)} × ${n(L.lntt[y])} = ${n(L.ty_le * L.lntt[y])}.`, [L.ty_le * L.lntt[y]]];
  if (g === 'E16a') return [`${nNhan('t')} Số E16 của ${short(lk)} năm ${k}: ${n(L.ty_le * L.lntt[k])}.`, [L.ty_le * L.lntt[k]]];
  if (g === 'E17') return [`${nNhan('b')} ${short(lk)} chia cổ tức ${n(L.co_tuc[y])}.<br>${nNhan('t')} ${pcVN(L.ty_le)} × ${n(L.co_tuc[y])} = ${n(L.ty_le * L.co_tuc[y])}.`, [L.ty_le * L.co_tuc[y]]];
  const nb = { E18: ['tiền gửi của Đại An tại Ngọc Ánh', gui.so_du], E19: ['khoản Gia Hưng vay Ngọc Ánh', vay.so_du], E20: ['lãi tiền gửi Đại An nhận trong năm', gui.lai], E21: ['lãi Gia Hưng trả Ngọc Ánh trong năm', vay.lai] }[g];
  return nb ? [`${nNhan('b')} Số dư hoặc số phát sinh ${nb[0]}: ${n(nb[1])}.`, [nb[1]]] : ['', []];
}
const nBtBang = ds => ds.length ? nBang(['Bút toán', 'Số lấy từ đâu', 'WP'], ds.filter(b => b.dong.some(l => l.no || l.co)).map(b => [`${b.id}. ${b.tieu_de}`, nBt(b)[0], nWp(b.wp, { bt: b.id, tab: 'AJE' })])) : '<p>Năm này không có bút toán.</p>';
const nBtId = (...ids) => nBtBang(D.but_toan_hop_nhat[nNam].filter(b => idIn(b.id, ids)));
const nMuc = t => `<h4>${t}</h4>`;
const nInput = (tk = '') => nWp('RPT-001', { tab: 'Input Data', tk });
// Chi tieu tren bao cao: ten dong -> cac tai khoan va dau
const N_BC = { 'Tiền': [['111', '1121TV', '113'], 1], 'Phải thu': [['131', '138'], 1], 'Hàng tồn kho': [['156'], 1], 'Cho vay nội bộ': [['1283NB'], 1], 'Cho vay khách hàng (ngân hàng)': [['1283KH'], 1], 'TSCĐ (giá trị còn lại)': [['211', '214'], 1], 'Đầu tư vào công ty con': [['221'], 1], 'Đầu tư vào công ty liên kết': [['222'], 1], 'Đầu tư khác': [['228'], 1], 'Tài sản thuế hoãn lại': [['243'], 1], 'Lợi thế thương mại': [['279'], 1], 'Phải trả người bán': [['331'], -1], 'Thuế phải nộp': [['3334'], -1], 'Vay': [['341', '341NB', '341TV'], -1], 'Tiền gửi của khách hàng (ngân hàng)': [['311TG'], -1], 'Vốn góp': [['411'], -1], 'Lợi ích cổ đông không kiểm soát': [['429'], -1],
  'Doanh thu thuần': [['511'], -1], 'Giá vốn hàng bán': [['632'], -1], 'Doanh thu tài chính': [['515'], -1], 'Chi phí tài chính': [['635'], -1], 'Chi phí bán hàng và quản lý': [['642'], -1], 'Phần lãi trong công ty liên kết': [['LK'], -1], 'Chi phí thuế TNDN': [['821'], -1], '- Của cổ đông không kiểm soát': [['NCI'], 1] };
const nBaoCao = ds => ds.filter(([ten, v]) => N_BC[ten] && v).map(([ten]) => nTach(ten, N_BC[ten][0], N_BC[ten][1])).join('');
const nBdNci = y => { const n = D.bien_dong_von[y].NCI, dau = y === YEARS[0] ? nBangNciMua() : nTach(`Số chốt 31/12/${y - 1}`, ['429'], -1, false, y - 1);
  return nNguon([['t', `Đầu kỳ ${fmt(n[0])}`, y === YEARS[0] ? 'Cộng NCI ngày mua 31/12/2025 của các công ty con (E02, E03), xem bảng dưới.' : `Số cuối kỳ năm ${y - 1} đã chốt, xem phần tách dưới.`, nWp('23700', { tab: y === YEARS[0] ? 'T03 Cong ty con' : 'Note for FS', tk: y === YEARS[0] ? '' : '429', nam: y })],
    ['t', `Phần lãi trong năm ${fmt(n[1])}`, 'Bút toán E15: cộng phần NCI trong lãi từng công ty con.', nWp('23700.T09', { bt: 'E15', nam: y })],
    ['b', `Cổ tức ${fmt(n[2])}`, n[2] ? 'Cổ tức các công ty con trả cho cổ đông ngoài (bút toán E13, E14).' : 'Năm này chỉ Bảo Tín chia cổ tức, mà Đại An nắm 100% Bảo Tín nên không có phần trả cổ đông ngoài.', nWp('25100', { tab: 'AJE', nam: y })],
    ['t', `Cuối kỳ ${fmt(n[3])}`, 'Đầu kỳ + phần lãi − cổ tức.', nWp('23700', { tab: 'Summary', tk: '429', nam: y })]]) + dau; };
function nBangNciMua() {
  const L = D.loi_the_thuong_mai, r = Object.keys(L).map(e => [short(e), L[e].tai_san_thuan, pcVN(1 - L[e].ty_le), L[e].nci]);
  return nGap(`NCI tại ngày mua: <b>${fmt(r.reduce((s, x) => s + x[3], 0))}</b>. Minh Tâm cộng thêm 0,016 là phần của cổ đông ngoài Phú Gia (TT202 Điều 42, 45).`, nBang(['Công ty', 'Tài sản thuần ngày mua', 'Tỷ lệ NCI', 'NCI ngày mua'], [...r, ['Cộng', '', '', r.reduce((s, x) => s + x[3], 0)]], true));
}
const N_421 = { 'Đầu tư và LTTM': ['642', 'E04', 'E04a'], 'Hàng tồn kho nội bộ': ['632', 'E07', 'E06a'], 'Cổ đông không kiểm soát': ['NCI', 'E15', 'E15a'], 'Công ty liên kết': ['LK', 'E16', 'E16a'] };
function nVe421() {
  const [tk, nay, truoc] = N_421[LESSONS[lesson].t], y = nNam, dau = YEARS[0], so = (q, id, a) => D.but_toan_hop_nhat[q].filter(b => idIn(b.id, [id])).reduce((s, b) => s + nNet(b, [a]), 0);
  if (y === dau) {
    const co = nTachSo(['421'], -1).hn, lai = nTachSo(nPL, -1).hn;
    return nNguon([['t', `Số dư Có 421: ${fmt(co)}`, '421 trên sổ các đơn vị, trừ phần đã có tại ngày mua (E01, E02), cộng lại cổ tức nội bộ (E12). Xem phần tách thứ nhất và thứ hai.', nTk('421')],
      ['t', `Lãi năm nay: ${fmt(lai)}`, 'Cộng mọi tài khoản kết quả kinh doanh sau bút toán hợp nhất. Xem phần tách thứ ba.', nInput(nPL.join(','))],
      ['t', `${nay} làm lãi ${-so(y, nay, tk) < 0 ? 'giảm' : 'tăng'}: ${fmt(-so(y, nay, tk))}`, `Tổng các dòng ${tk} của ${nay}. Xem bảng bút toán bên dưới.`],
      ['t', `Lợi nhuận sau thuế chưa phân phối: ${fmt(co + lai)}`, `${soVN(co)} + ${soVN(lai)} = ${soVN(co + lai)}, bằng mã 420 trên báo cáo.`, nWp('RPT-001', { tab: 'BS', tk: '420' })]])
      + nMuc('Tách từng số') + nTach('Số dư Có 421 sau bút toán', ['421'], -1, true) + n421DonVi() + nTachLai(false) + nGap(`Bút toán ${nay}`, nBtId(nay));
  }
  return nNguon([['t', `Vế 421 của ${truoc}: ${fmt(Math.abs(so(y, truoc, '421')))}`, `Lấy lại số ${nay} đã ghi năm ${y - 1}.`, nWp(D.but_toan_hop_nhat[y - 1].find(b => idIn(b.id, [nay])).wp, { bt: nay, tab: 'AJE', nam: y - 1 })],
    ['t', `${nay} ghi vào ${tk} năm ${y}: ${fmt(Math.abs(so(y, nay, tk)))}`, 'Tính mới theo số liệu năm nay.']]) + nMuc('Từng bút toán') + nBtId(truoc, nay);
}
const nDonVi3 = () => nNguon([['b', 'Doanh thu từng đơn vị', 'TK 511 trên BCTC riêng.', nInput('511')],
  ['b', 'Lợi nhuận sau thuế từng đơn vị', 'Cộng mọi tài khoản kết quả kinh doanh trên BCTC riêng.', nInput(nPL.join(','))],
  ['t', 'Tổng tài sản từng đơn vị', `Cộng các TK ${ASSET_AC.join(', ')} trên BCTC riêng.`, nInput(ASSET_AC.join(','))],
  ['b', 'Công ty liên kết', 'BCTC riêng giả lập của từng công ty. WP chỉ có lợi nhuận sau thuế, tỷ lệ và giá gốc vì tập đoàn không cộng ngang các công ty này.', nWp('23700.T04')]])
  + nMuc('Tách dòng Hợp nhất') + nTach('Doanh thu', ['511'], -1) + nTachLai(false) + nGap(`Tổng tài sản: <b>${fmt(nTachSo(ASSET_AC).hn)}</b>`, `<p>Lợi nhuận sau thuế ở bảng là lãi trước khi tách NCI. Cộng thêm ${fmt(nTachSo(['NCI']).hn)} của NCI vào số lãi trên sẽ ra số ở bảng.</p>` + nBang(['Tài khoản', 'Cộng ngang', 'Bút toán', 'Hợp nhất', 'WP'], ASSET_AC.map(a => [a, nTachSo([a])]).filter(([, x]) => x.cn || x.hn).map(([a, x]) => [`${a} – ${accName[a]}`, x.cn, x.hn - x.cn, x.hn, nTk(a)])));
const nMang = () => { const p = nNam - 1, d = (ten, tu, sang) => [ten, tu, sang]; return nBang(['Chỉ tiêu', `Chốt 31/12/${p}`, `Đầu kỳ ${nNam}`], [
  d('Vốn góp', nWp('25100', { tab: 'Summary', tk: '411', nam: p }) + ' Vốn góp công ty mẹ sau loại trừ', 'Không có phát sinh, bằng số chốt'),
  d('Lợi nhuận chưa phân phối', nWp('RPT-001', { tab: 'BS', tk: '420', nam: p }) + ' 421 cộng lãi năm ' + p, 'Bằng số chốt'),
  d('Lợi ích cổ đông không kiểm soát', nWp('23700', { tab: 'Summary', tk: '429', nam: p }), 'NCI ngày mua (E02, E03) + E15a'),
  d('Lợi thế thương mại còn lại', nWp('23700', { tab: 'Summary', tk: '279', nam: p }), `LTTM gốc ${fmt(nGocLTTM())} − E04a ${fmt(nGocLTTM() / 10)}`),
  d('Đầu tư vào công ty liên kết', nWp('23700.T04', { nam: p }), 'Giá gốc ' + fmt(Object.values(D.lien_ket).reduce((s, x) => s + x.gia_goc, 0)) + ' + E16a'),
  d('Lãi chưa thực hiện trong tồn kho', nWp('23400.T01', { bt: 'E07', nam: p }), 'E06a'),
  d('Thuế hoãn lại của khoản lãi đó', nWp('23400.T01', { bt: 'E08', nam: p }), 'E06b')]) + nMuc('Bút toán mang sang') + nBtId('E04a', 'E06a', 'E06b', 'E15a', 'E16a') + nMuc('Kiểm tra 421 đầu kỳ') + `<p>Đầu năm trên sổ = số dư Có 421 trên BCTC riêng năm ${nNam} của Đại An và 11 công ty con, cộng lại cổ tức đã chia trong năm.</p>` + nMuc('Tách số đã chốt') + nTach('421 (chưa cộng lãi)', ['421'], -1, false, p) + nTachLai(false, p); };
const nSoHuu = wp => nNguon([['b', 'Tỷ lệ từng đơn vị nắm', 'Danh mục đầu tư giả lập của tập đoàn mẫu. Không lấy từ doanh nghiệp thật.', wp ? nWp('23700.T02') : ''],
  ['t', 'Biểu quyết của tập đoàn', 'Cộng tỷ lệ của Đại An và của các công ty con cùng nắm.', wp ? nWp('25100', { tab: 'Control component' }) : ''], ['t', 'Lợi ích của Đại An', 'Nhân theo chuỗi rồi cộng.'],
  ['q', 'Ngưỡng 50% và 20%', 'TT202 Điều 9; VAS 07 (từ 20% là có ảnh hưởng đáng kể).']]);
const nCongNo = () => { const c = D.cong_no_noi_bo[nNam], w = nWp('23300.T01', { bt: 'E09' }); return nNguon([...c.chi_tiet.flatMap(x => { const [a, b] = x.tk.split('/'); return [['b', `${x.tk}, Cát Tường phải thu ${fmt(x.phai_thu)}`, `TK ${a} trên sổ Cát Tường, phần với Đại An (${x.noi_dung.toLowerCase()}).`, w], ['b', `${x.tk}, Đại An phải trả ${fmt(x.phai_tra)}`, `TK ${b} trên sổ Đại An, phần với Cát Tường.`, w]]; }),
  ['t', `Chênh lệch ${fmt(c.chenh_lech)}`, 'Tổng phải thu − tổng phải trả.', w]]); };
const nIc = () => { const c = D.ic[nNam], p = D.ic[nNam - 1]; return nNguon([['b', `Doanh thu bán cho Đại An ${fmt(c.sales)}`, 'Sổ Cát Tường, giao dịch với Đại An.', nWp('27000', { tab: 'Giao dich' }) + ' ' + nWp('26010', { bt: 'E05', tab: 'AJE' })],
  ['g', 'Biên lãi 20%', 'Bài đặt lãi gộp bằng 20% giá bán nội bộ, không đổi giữa các năm.', nWp('23400.T01', { bt: 'E07' })],
  ['t', `Giá vốn ${fmt(c.cost)}, lãi gộp ${fmt(c.sales - c.cost)}`, `${soVN(c.sales)} × 80% và ${soVN(c.sales)} × 20%.`],
  ['b', `Hàng nội bộ đầu kỳ ${fmt(c.held_open)}`, p ? `Bằng hàng còn giữ cuối năm ${nNam - 1}.` : 'Năm đầu sau ngày mua nên chưa có hàng nội bộ.', p ? nWp('23400.T01', { bt: 'E07', nam: nNam - 1 }) : ''],
  ['b', `Hàng nội bộ cuối kỳ ${fmt(c.held_close)}`, 'Số kiểm kê giả lập ở kho Đại An, theo giá mua của Cát Tường.', nWp('23400.T01', { bt: 'E07' })],
  ['g', 'Thuế suất 20%', 'Áp dụng chung cho mọi đơn vị trong bộ số.', nWp('23400.T01', { bt: 'E08' })],
  ['t', 'Lãi chưa thực hiện, thuế hoãn lại', 'Hàng nội bộ × 20%, rồi nhân thuế suất 20%. Xem từng bút toán dưới.']]) + nBtId('E05', 'E06a', 'E06b', 'E07', 'E08'); };
const nNciTungCon = () => { const n = D.nci_chi_tiet[nNam]; return nNguon([['b', 'Vốn chủ cuối kỳ', 'TK 411, 421 và các tài khoản kết quả kinh doanh trên BCTC riêng từng công ty.', nInput(['411', '421', ...nPL].join(','))],
  ['b', 'LNST năm', 'Cộng tài khoản kết quả kinh doanh trên BCTC riêng.', nInput(nPL.join(','))],
  ['t', 'Điều chỉnh của Cát Tường', 'Lãi chưa thực hiện sau thuế của hàng bán cho Đại An (E06, E07, E08).', nWp('23400.T01', { bt: 'E07' })],
  ['t', 'Điều chỉnh của công ty có đầu tư', 'Cộng phần lãi ở đơn vị đang nắm, trừ cổ tức nhận từ đơn vị đó.', nWp('23700.T02')],
  ['t', 'Tỷ lệ NCI trực tiếp', '100% − biểu quyết của tập đoàn.', nWp('23700.T09', { bt: 'E15' })],
  ['t', `Phần NCI trong lãi ${fmt(Object.values(n).reduce((s, v) => s + v, 0))}`, 'LNST dùng chia NCI × tỷ lệ NCI trực tiếp. WP T09 có số từng công ty.', nWp('23700.T09', { bt: 'E15' })]])
  + nGap('LNST từng công ty tách theo tài khoản', nBang(['Công ty', 'Thu nhập', 'Chi phí', 'LNST'], Object.keys(n).map(e => { const a = nPL.map(k => -(D.tb[nNam][e][k] || 0)); return [short(e), a.filter(v => v > 0).reduce((s, v) => s + v, 0), a.filter(v => v < 0).reduce((s, v) => s + v, 0), a.reduce((s, v) => s + v, 0)]; }))); };
const nLienKet = () => nNguon([['b', 'Giá gốc', 'TK 222 và 228 trên sổ riêng của đơn vị đầu tư.', nWp('23700.T04')], ['b', 'Tỷ lệ nắm giữ', 'Danh mục đầu tư giả lập; gồm cả phần công ty con cùng nắm.', nWp('23700.T02')], ['b', 'Lãi sau thuế và cổ tức của từng công ty liên kết', 'BCTC riêng giả lập của công ty liên kết.', nWp('23700.T04')], ['t', 'LTTM trong giá trị đầu tư', 'Giá gốc − tỷ lệ × tài sản thuần của công ty liên kết tại 31/12/2025, làm tròn đến triệu đồng. Chỉ để theo dõi, không phân bổ.', nWp('23700.T04')], ['t', 'Phần lãi, phần cổ tức, số cuối kỳ', 'Giá gốc + tỷ lệ × lãi − tỷ lệ × cổ tức.']])
  + nTach('Đầu tư vào công ty liên kết trên báo cáo', ['222']);
const nNganHang = () => nNguon([['b', 'Tiền gửi, khoản vay, lãi tiền gửi, lãi cho vay', 'Sổ của Đại An, Gia Hưng và Ngọc Ánh; hai bên ghi bằng nhau.', nWp('24400.T03', { bt: 'E18' })], ['b', 'Số dư 1121TV, 311TG, 1283KH, 341TV từng đơn vị', 'BCTC riêng trước hợp nhất.', nWp('24400', { tab: 'Summary', tk: '311TG,1283KH,341TV' }) + ' ' + nWp('23100', { tab: 'Summary', tk: '1121TV' })], ['t', 'Chênh lệch, cộng ngang', 'Trừ và cộng các số trên.']]) + nBtId('E18', 'E19', 'E20', 'E21');
const nMaTran = (them = '') => nNguon([['g', 'Phải thu, phải trả của 8 cặp', 'Số đặt riêng cho bài này, có chỗ lệch để luyện. Không nằm trên WP và không vào bảng hợp nhất.'], ['t', 'Chênh lệch từng ô', 'Phải thu − phải trả.'], ['t', 'Số sau xử lý', 'Số ban đầu cộng hoặc trừ bút toán sửa của từng cặp.']]) + nGap('Số giả định của từng cặp', nBang(['Bên phải thu', 'Bên phải trả', 'Cặp tài khoản', 'Phải thu', 'Phải trả', 'Sau xử lý: thu', 'Sau xử lý: trả'], IC.map(p => [short(p.thu), short(p.tra), `${p.tk}/${+p.tk + 200}`, p.pt, p.ptr, p.ptS, p.ptrS])), true) + them;
const nCoTuc = () => nNguon([['b', 'Cổ tức từng công ty chia', 'Số giả lập của bộ số mẫu, đã trừ vào 421 trên sổ công ty chia.', nWp('25100', { tab: 'AJE' })], ['b', 'Tỷ lệ nắm giữ', 'Phần các đơn vị trong tập đoàn nắm trực tiếp.', nWp('23700.T02')], ['t', 'Phần tập đoàn, phần NCI', 'Cổ tức × tỷ lệ tập đoàn; cổ tức × phần còn lại.']]) + nBtId('E12', 'E13', 'E14') + n421DonVi();
const nNgayMua = () => nNguon([['b', 'Số dư từng khoản tại 31/12/2025', 'Bảng số dư ngày mua giả lập của từng công ty con. WP chỉ có tài sản thuần từng công ty (sheet T03), chưa có số dư từng tài khoản; bảng trên trang là nguồn đầy đủ.', nWp('23700.T03')], ['t', 'Tài sản thuần', 'Vốn góp + LNSTCPP, hoặc tổng tài sản − nợ phải trả.'], ['b', 'Tỷ lệ nắm giữ', 'Danh mục đầu tư giả lập.', nWp('23700.T02')]]);
const nVon = y => { const v = D.bien_dong_von[y], w = (o) => nWp('25100', { ...o, nam: y }); return nNguon([['b', `Vốn góp ${fmt(v['Vốn góp'][0])}`, 'Vốn của công ty mẹ; vốn công ty con đã loại trừ.', w({ tab: 'Summary', tk: '411' })], ['t', `LNCPP đầu kỳ ${fmt(v.LNCPP[0])}`, y === YEARS[0] ? '421 của Đại An tại ngày mua 31/12/2025. 421 của công ty con đã loại ở E01, E02.' : `Số chốt 31/12/${y - 1}.`, w({ tab: 'Note for FS', tk: '421' })], ['t', `Lãi của công ty mẹ ${fmt(v.LNCPP[1])}`, 'Lãi năm sau khi trừ phần NCI.', nWp('RPT-001', { tab: 'Input Data', tk: nPL.join(','), nam: y })], ['b', `Cổ tức Đại An chia ${fmt(v.LNCPP[2])}`, 'Số giả lập, trừ vào 421 trên sổ Đại An. WP chỉ thể hiện chung trong biến động của 421.', w({ tab: 'Note for FS', tk: '421' })], ['t', `LNCPP cuối kỳ ${fmt(v.LNCPP[3])}`, 'Đầu kỳ + lãi − cổ tức.', nWp('RPT-001', { tab: 'BS', tk: '420', nam: y })]]) + nTachLai(false, y) + nMuc('Dòng NCI') + nBdNci(y); };
// Bang bat tat but toan cua bai nang cao
const nLab = k => () => nNguon([['g', `Cột ${LAB[k].cols.join(', ')}`, 'Số dư trên sổ từng đơn vị, đặt sẵn cho khớp các tình huống của bài.'], ['t', 'Cột Bút toán', 'Cộng các bút toán đang bật, xem bảng dưới.'], ['t', 'Cột Hợp nhất', 'Các cột đơn vị + cột Bút toán.'], ['t', 'Cột Phải bằng', 'Kết quả khi bật đủ bút toán.']])
  + nBang(['Bút toán', 'Ghi vào', 'Nguồn'], LAB[k].en.map(e => [`${e.id}. ${e.t}`, e.l.map(l => `${l[1] ? 'Nợ' : 'Có'} ${LAB[k].rows[l[0]][0].split(' – ')[0]}: ${soVN(l[1] || l[2])}`).join('<br>'), 'Tính ở phần tình huống của bài']))
  + nMuc('Số giả định trên sổ từng đơn vị') + nBang(['Tài khoản', ...LAB[k].cols], LAB[k].rows);
const nCalc = k => () => nNguon([...CALC[k].f.map(f => ['g', `${f[0]}: ${soVN(f[1])}`, 'Số ban đầu, lấy theo ví dụ trong bài. Bạn gõ số khác thì kết quả tính lại theo số đó.']), ['t', 'Bảng kết quả', { fx: 'Tài sản thuần × tỷ giá cuối kỳ, vốn × tỷ giá lịch sử, lãi × tỷ giá bình quân; phần lệch là chênh lệch quy đổi.', nci: 'Từng khoản × tỷ lệ NCI của giai đoạn đó.', dp: 'Số dư cuối năm, phần đã hoàn trong năm, và thuế = số dự phòng × thuế suất.' }[k]]]);
const nXt = () => nNguon([['g', 'Số của từng cột đơn vị', 'Bộ số nhỏ đặt riêng cho bài này. Không phải bộ số mẫu trên WP.'], ['t', 'Cột Bút toán', 'Cộng các bút toán đang bật, cách tính ở bảng dưới.'], ['t', 'Cột Hợp nhất', 'Cộng các cột đơn vị và cột Bút toán.']]) + nGap(`Số của ${XT.en.length} bút toán tính từ đâu`, nBang(['Bút toán', 'Cách tính', 'Ghi sổ'], XT.en.map(e => [`${e.id}. ${e.t}`, e.w, e.l.map(l => `${l[1] ? 'Nợ' : 'Có'} ${l[0]}: ${soVN(l[1] || l[2])}`).join('<br>')])), true);

// Bai co ban (so di vao bang hop nhat): [bieu thuc tim tieu de the, ham ve noi dung, cac loai nguon]
const N_CB = {
  'Tập đoàn mẫu': [[/^Tập đoàn mẫu/, () => nSoHuu(moBai1()), 'bt'], [/^Tự phân loại/, () => nSoHuu(false), 'bt'], [/^Tóm tắt bộ dữ liệu/, nDonVi3, 'bt'],
    [/^Quan hệ nội bộ/, () => nBang(['Nội dung', 'Nguồn'], [['Doanh thu bán hàng nội bộ', nNhan('b') + ' Bút toán E05 ' + nWp('26010', { bt: 'E05', tab: 'AJE' })], ['Lãi chưa thực hiện trong tồn kho', nNhan('t') + ' E07 ' + nWp('23400.T01', { bt: 'E07' })], ['Phải thu nội bộ, chênh lệch', nNhan('b') + ' ' + nWp('23300.T01', { bt: 'E09' })], ['Vay, lãi vay nội bộ', nNhan('b') + ' E10, E11 ' + nWp('24400.T01', { bt: 'E10' })], ['Cổ tức', nNhan('t') + ' E12, E13, E14 (công ty con) và E17 (liên kết) ' + nWp('25100', { tab: 'AJE' })], ['Lợi thế thương mại còn lại', nNhan('t') + ' ' + nTk('279')], ['Lợi ích cổ đông không kiểm soát', nNhan('t') + ' ' + nTk('429')], ['Số bút toán', nNhan('t') + ' Đếm danh sách bút toán của năm ' + nWp('RPT-001', { tab: 'AJE tong hop' })]]), 'bt']],
  'Cộng ngang': [[/^Mang số chốt/, nMang, 'bt'], [/^Cộng ngang/, () => nNguon([['b', 'Số từng đơn vị', 'Bảng cân đối phát sinh trên BCTC riêng giả lập của 12 đơn vị.', nInput()], ['t', 'Cột Cộng ngang', 'Cộng 12 cột đơn vị, là cột Preliminary trên WP.', nInput()]]) + n421DonVi(), 'bt']],
  'Đầu tư và LTTM': [[/^Loại trừ đầu tư/, () => nNguon([['b', 'Giá gốc', 'TK 221, 228 trên sổ riêng của đơn vị đầu tư.', nWp('23700', { tab: 'Summary', tk: '221,228' })], ['b', 'Tài sản thuần ngày mua', 'Vốn góp + 421 của công ty con tại 31/12/2025, xem phần Số dư các công ty con tại ngày mua.', nWp('23700.T03')], ['b', 'Tỷ lệ', 'Danh mục đầu tư giả lập.', nWp('23700.T02')], ['t', 'LTTM, NCI ngày mua', 'Giá gốc − tỷ lệ × tài sản thuần; phần còn lại của tài sản thuần là NCI.', nWp('23700.T03')], ['g', 'Phân bổ 10 năm', 'Bài chọn chia đều 10 năm.'], ['q', 'Tối đa 10 năm', 'TT202 Điều 10 khoản 9 điểm a, Điều 20.']]), 'bt'], [/^Số dư các công ty con/, nNgayMua, 'bt']],
  'Hàng tồn kho nội bộ': [[/^(Số liệu bán hàng|Bán hàng nội bộ)/, nIc, 'bg']],
  'Công nợ và vay nội bộ': [[/^Công nợ và khoản vay/, nCongNo, 'bt'], [/^Khoản tiền đang chuyển/, () => nNguon([['g', 'Ngày 31/12 và 02/01, ủy nhiệm chi, giấy báo Có', 'Tình huống đặt ra để giải thích khoản lệch.'], ['b', `Phải thu, phải trả ${fmt(D.cong_no_noi_bo[nNam].chi_tiet[0].phai_thu)} và ${fmt(D.cong_no_noi_bo[nNam].chi_tiet[0].phai_tra)}`, 'Sổ Cát Tường và sổ Đại An.', nWp('23300.T01', { bt: 'E09a' })], ['t', `Tiền đang chuyển ${fmt(D.cong_no_noi_bo[nNam].chenh_lech)}`, 'Phải thu − phải trả.', nWp('23300', { bt: 'E09a', tab: 'AJE' })]]), 'gb'], [/^Tiền gửi và cho vay/, nNganHang, 'bt']],
  'Ma trận công nợ': [[/^(Ma trận|Luyện tập|Sau xử lý|Đừng chỉ|.* phải thu, .* phải trả)/, () => nMaTran(), 'gt'], [/^Giả định ngưỡng/, () => nNguon([['g', `Ngưỡng từng khoản ${IC_MUC}, ngưỡng tổng ${IC_TONG}`, 'Bài tự đặt để luyện. Thực tế lấy theo quy chế hợp nhất của tập đoàn.'], ['q', 'Đối chiếu rồi loại trừ hoàn toàn số dư nội bộ', 'TT202 Điều 32 khoản 1, 2.']]), 'g']],
  'Cổ tức nội bộ': [[/^Cổ tức các công ty con/, nCoTuc, 'bt']],
  'Cổ đông không kiểm soát': [[/^Lợi ích cổ đông/, () => nBdNci(nNam), 'bt'], [/^Số liệu từng công ty con/, nNciTungCon, 'bt'], [/^NCI khi có đầu tư chéo/, () => nNguon([['b', 'Đại An nắm 53% Minh Tâm, Phú Gia nắm 5% Minh Tâm, Đại An nắm 96% Phú Gia', 'Danh mục đầu tư giả lập của tập đoàn mẫu.', nWp('23700.T02')], ['t', 'Cổ đông ngoài 42% Minh Tâm và 4% Phú Gia', '100% − 53% − 5% = 42%; 100% − 96% = 4%.'], ['t', '4,8%; 0,2%; 57,8%; 42,2%; 58%', 'Lợi ích thì nhân theo chuỗi; cổ tức thì cộng tỷ lệ đứng tên.', nWp('25100', { tab: 'Control component' })]]), 'bt']],
  'Công ty liên kết': [[/^Công ty liên kết/, nLienKet, 'bt']],
  'Thực hành bảng hợp nhất': [[/^Bảng hợp nhất/, () => nNguon([['b', 'Cột Preliminary', 'Cộng ngang BCTC riêng của 12 đơn vị.', nInput()], ['t', 'Cột AJE', 'Các bút toán hợp nhất đang bật.', nWp('RPT-001', { tab: 'AJE tong hop' })], ['t', 'Cột Final', 'Preliminary + AJE. Phần tách dưới đây tính khi bật đủ bút toán.', nInput()]]) + nMuc('Tách từng tài khoản') + D.tai_khoan.filter(a => { const x = nTachSo([a.ma]); return x.cn || x.bt.length; }).map(a => nTach(`${a.ma} – ${a.ten}`, [a.ma])).join(''), 'bt']],
  'Báo cáo hợp nhất': [[/^Báo cáo tình hình tài chính/, () => { const b = D.bao_cao[nNam]; return '<p>Bấm từng dòng để xem số của từng đơn vị và từng bút toán. ' + nWp('RPT-001', { tab: 'BS' }) + '</p>' + nMuc('Tài sản') + nBaoCao(b.assets) + nMuc('Nguồn vốn') + nBaoCao(b.liab) + nMuc('Lợi nhuận chưa phân phối') + `<p>${nNhan('t')} Số dư Có 421 ${fmt(nTachSo(['421'], -1).hn)} + lãi năm nay ${fmt(nTachSo(nPL, -1).hn)} = ${fmt(nTachSo(['421', ...nPL], -1).hn)}.</p>` + nTach('Số dư Có 421 sau bút toán', ['421'], -1) + n421DonVi() + nTachLai(false); }, 'bt'],
    [/^Kết quả kinh doanh/, () => '<p>Bấm từng dòng để xem số của từng đơn vị và từng bút toán. ' + nWp('RPT-001', { tab: 'IS' }) + '</p>' + nBaoCao(D.bao_cao[nNam].pl) + nNguon([['t', 'Lợi nhuận gộp', 'Doanh thu thuần − giá vốn hàng bán.'], ['t', 'Lợi nhuận trước thuế', 'Lợi nhuận gộp + doanh thu tài chính − chi phí tài chính − chi phí bán hàng và quản lý + phần lãi liên kết.'], ['t', 'Lợi nhuận sau thuế', 'Lợi nhuận trước thuế − chi phí thuế.'], ['t', 'Của cổ đông công ty mẹ', 'Lợi nhuận sau thuế − phần của cổ đông không kiểm soát.']]), 'bt']],
  'Khép sổ': [[/^Khép sổ/, () => nVon(2026), 'bt', 2026]],
};
// Cau tu dien dung bo so mau
const N_CAU = { 'q-gw': () => nNguon([['b', 'Giá gốc, tài sản thuần, tỷ lệ', 'Bảng Tất cả công ty con ở đầu bài.', nWp('23700.T03')], ['t', 'LTTM gốc', 'Cộng cột LTTM của bảng đó.'], ['g', 'Phân bổ đều 10 năm', 'Mức bài chọn.']]), 'q-urp': nIc, 'q-diff': nCongNo, 'q-ma': () => nMaTran(), 'q-nci': nNciTungCon, 'q-bank': nNganHang, 'a-end': () => nBdNci(year) };
// The "Ve 421" va the but toan dung chung cho moi bai co ban
const N_CHUNG = [[/^Vế 421/, nVe421, 'bt'], [/^Bút toán năm/, c => nBtBang([...c.querySelectorAll('.entry > h3')].map(h => D.but_toan_hop_nhat[nNam].find(b => h.textContent.startsWith(b.id + '. '))).filter(Boolean)), 'bt']];

// Noi dung khung va danh sach nhan cua mot the; null = the khong co so can ghi nguon
function nTim(c) {
  const t = LESSONS[lesson].t, q = c.querySelector(':scope > [data-quiz]');
  if (q) {
    const id = q.dataset.quiz;
    if (N_CAU[id]) return [N_CAU[id], id === 'q-ma' ? 'g' : 'bt'];
    const x = (N_TH[t] || {})['#' + id];
    return [() => nNguon(x ? nDong(x) : [['g', 'Các số trong câu hỏi', 'Đặt riêng cho câu này, không lấy từ bộ số mẫu, không có trên WP.'], ['t', 'Đáp án', 'Tính từ chính các số trong câu hỏi; bấm Kiểm tra để xem từng bước.']]), 'g'];
  }
  const h = c.querySelector(':scope > h2, :scope > h3'); if (!h) return null;
  const ten = h.textContent.trim();
  if (ten.startsWith('Câu hỏi trắc nghiệm')) return /\d/.test(c.textContent.replace(/TT\d+|VAS \d+|20\d\d/g, '')) ? [() => nNguon(lesson <= basicEnd() ? [['b', 'Số trong câu hỏi và phương án', 'Lấy từ các bảng của bài này; mở nút Nguồn số liệu ở bảng tương ứng để xem WP.']] : [['g', 'Số trong câu hỏi và phương án', 'Lấy từ tình huống giả định của bài, hoặc đặt riêng cho câu hỏi.']]), lesson <= basicEnd() ? 'b' : 'g'] : null;
  const r = [...(N_CB[t] || []), ...(lesson <= basicEnd() ? N_CHUNG : [])].find(x => x[0].test(ten));
  if (r) return [() => r[1](c), r[2], r[3]];
  const k = Object.keys(N_TH[t] || {}).find(x => ten.startsWith(x)); if (!k) return null;
  const x = N_TH[t][k]; if (!x) return null;
  return typeof x === 'function' ? [x, 'gt'] : [() => nNguon(nDong(x)), [...new Set(x.map(d => d[0]))].join('')];
}
const nDong = x => x.map(([k, so, tu, wp]) => [k, so, tu || 'Đặt ra cho tình huống này, không lấy từ bộ số mẫu.', wp ? wp() : '']);
// Gan nut vao moi the co so (chay sau cung trong render)
function ganNguon() {
  document.querySelectorAll('#main .card').forEach(c => {
    const x = nTim(c); if (!x) return;
    const nhan = ['g', 'b'].filter(k => x[1].includes(k)).map(nNhan).join(' ');
    const p = document.createElement('p'); p.className = 'nguon-dong';
    p.innerHTML = `<button type="button" class="nut-nguon" title="Xem số trong phần này lấy từ đâu">🔍 Nguồn số liệu</button> ${nhan}`;
    const h = c.querySelector(':scope > h2, :scope > h3, :scope > label');
    h.after(p); p.firstChild.nguon = [c, x];
  });
}
function xemNguon(nut) {
  const [c, x] = nut.nguon; nNam = x[2] || year;
  let dl = document.getElementById('nguon-xem');
  if (!dl) { dl = document.createElement('dialog'); dl.id = 'nguon-xem'; dl.setAttribute('aria-label', 'Nguồn số liệu'); document.body.append(dl); dl.addEventListener('click', ev => { if (ev.target === dl || ev.target.closest('[data-dong]')) dl.close(); }); }
  const h = c.querySelector(':scope > h2, :scope > h3'), ten = h ? [...h.childNodes].filter(n => !n.matches?.('.tag-rieng')).map(n => n.textContent).join('').trim() : 'Câu tự điền';
  const nd = x[0]();
  const giai = { g: 'số đặt ra để luyện tập, không lấy từ báo cáo nào', b: 'số có sẵn trên BCTC riêng của tập đoàn mẫu, cũng là số giả định, không phải doanh nghiệp thật. Bấm nút WP để đối chiếu', t: 'tính từ các số khác, có ghi phép tính hoặc cách tính', q: 'theo văn bản pháp luật' };
  dl.innerHTML = `<div class="wp-xem-dau"><strong>🔍 Nguồn số liệu · ${esc(ten)}${/b/.test(x[1]) && !ten.includes(nNam) ? ' · năm ' + nNam : ''}</strong><button type="button" class="btn" data-dong>Đóng</button></div>
    <ul class="n-giai">${Object.keys(N_LOAI).filter(k => nd.includes('n-nhan n-' + N_LOAI[k][0] + '"')).map(k => `<li>${nNhan(k)} ${giai[k]}.</li>`).join('')}</ul><div class="n-nd">${nd}</div>`;
  dl.showModal(); dl.scrollTop = 0;
}
