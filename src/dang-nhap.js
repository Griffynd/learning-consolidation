// Cong dang nhap dung chung cho index.html va hoc-hop-nhat.html (v40).
// Tao boi: Ngo Ba Hung - Ngay: 2026-11-12
// Chua dang nhap thi chi hien form dang nhap, an toan bo noi dung trang.
// Luu y: day chi la che noi dung tren trinh duyet; ma nguon van cong khai tren GitHub.
// Chi duoc dien anon / publishable key, khong bao gio dien service_role / secret key.
const SB_URL = 'https://xclftmhcuelwavneafnk.supabase.co', SB_KEY = 'sb_publishable_opoCZ-tOdltH9IcNaQwnhg_2JkNGVnA';
const SB_ON = !!(SB_URL && SB_KEY), SESS_KEY = 'hoc-hop-nhat-phien';
let sess = null;
// v116 (Ngo Ba Hung 2026-12-14): tai khoan admin (app_metadata.vai_tro = 'admin', dat bang SQL tren Supabase) mo duoc moi bai va nam 2027
const laAdmin = () => !!(sess && sess.admin);
try { sess = JSON.parse(localStorage.getItem(SESS_KEY)); } catch (e) {}
function keepSess(t, email) {
  sess = { access_token: t.access_token, refresh_token: t.refresh_token, expires_at: Date.now() + t.expires_in * 1000, user_id: t.user.id, email: email || t.user.email, admin: (t.user.app_metadata || {}).vai_tro === 'admin' };
  try { localStorage.setItem(SESS_KEY, JSON.stringify(sess)); } catch (e) {}
}
function dropSess() {
  sess = null;
  try { localStorage.removeItem(SESS_KEY); } catch (e) {}
  khoaTrang();
}
async function freshSess() {
  if (sess.expires_at - Date.now() > 60000) return;
  const t = await fetch(SB_URL + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: sess.refresh_token }) });
  if (!t.ok) { dropSess(); throw new Error('Phiên đăng nhập đã hết hạn, mời đăng nhập lại.'); }
  keepSess(await t.json(), sess.email);
}
function khoaTrang() {
  document.documentElement.classList.add('khoa');
  if (document.getElementById('cong')) return;
  const c = document.createElement('div');
  c.id = 'cong';
  c.innerHTML = `<form id="cong-form" class="cong-the" autocomplete="on">
    <h1>Học hợp nhất báo cáo tài chính</h1>
    <p>Đăng nhập bằng tài khoản được cấp để vào học.</p>
    <label>Email<input type="email" name="email" autocomplete="username" required></label>
    <label>Mật khẩu<input type="password" name="pw" autocomplete="current-password" required></label>
    <button type="submit">Đăng nhập</button>
    <p class="cong-tb" role="status" aria-live="polite"></p>
    <p class="cong-phu">Chưa có tài khoản? Liên hệ người quản lý khóa học để được cấp.</p>
  </form>`;
  document.body.prepend(c);
  // v44: bao ly do khi vua tu dang xuat
  try { c.querySelector('.cong-tb').textContent = sessionStorage.getItem('cong-tb') || ''; sessionStorage.removeItem('cong-tb'); } catch (e) {}
  c.querySelector('[name=email]').focus();
}
function moTrang() {
  document.documentElement.classList.remove('khoa');
  const c = document.getElementById('cong');
  if (c) c.remove();
}
document.addEventListener('submit', async ev => {
  if (ev.target.id !== 'cong-form') return;
  ev.preventDefault();
  const f = ev.target, tb = f.querySelector('.cong-tb'), nut = f.querySelector('button');
  tb.textContent = 'Đang đăng nhập...'; nut.disabled = true;
  try {
    const email = f.email.value.trim();
    const r = await fetch(SB_URL + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: f.pw.value }) });
    if (!r.ok) throw new Error(r.status === 400 ? 'Sai email hoặc mật khẩu.' : 'Không đăng nhập được (lỗi ' + r.status + ').');
    keepSess(await r.json(), email);
    // Trang bai hoc dat ham nay de tai tien do cua tai khoan truoc khi mo trang
    if (typeof window.sauDangNhap === 'function') await window.sauDangNhap();
    moTrang();
    nutDangXuat();
  } catch (e) {
    tb.textContent = e.message.length > 120 ? 'Không kết nối được máy chủ, thử lại sau.' : e.message;
    nut.disabled = false;
  }
});
// v42: trang khong co khung tai khoan rieng (trang dau) thi them nut Dang xuat goc tren
function nutDangXuat() {
  if (!sess || document.getElementById('acct') || document.getElementById('cong-ra')) return;
  const b = document.createElement('div');
  b.id = 'cong-ra';
  b.innerHTML = `<span></span><button type="button">Đăng xuất</button>`;
  b.querySelector('span').textContent = sess.email;
  b.querySelector('button').addEventListener('click', () => {
    fetch(SB_URL + '/auth/v1/logout', { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + sess.access_token } }).catch(() => {});
    // Giong trang bai hoc: xoa tien do tren may de nguoi sau dung chung may khong thay
    try { localStorage.removeItem('hoc-hop-nhat-tien-do-v31'); } catch (e) {}
    dropSess();
    location.reload();
  });
  // v44: nam trong thanh tieu de (khong noi) de khong de len chu; khong co thanh tieu de thi dat dau trang
  const m = document.querySelector('.masthead');
  m ? m.append(b) : document.body.prepend(b);
}
// Sua boi Ngo Ba Hung - Ngay: 2026-11-16 (v44): tu dang xuat sau 30 phut khong thao tac
// Moc thao tac cuoi luu chung cho moi tab tren may. Khong day tien do khi tu dang xuat:
// tab de lau co the cu hon tien do da hoc tren may khac; thay doi cua tab nay da duoc luu ngay khi thao tac.
const IDLE_MS = 30 * 60 * 1000, ACT_KEY = 'hoc-hop-nhat-thao-tac';
let lastAct = Date.now();
const docAct = () => { try { return Number(localStorage.getItem(ACT_KEY)) || 0; } catch (e) { return 0; } };
function ghiAct() {
  const now = Date.now();
  if (now - lastAct < 5000) return;
  lastAct = now;
  try { localStorage.setItem(ACT_KEY, String(now)); } catch (e) {}
}
function tuDangXuat(reload) {
  const tb = 'Đã tự đăng xuất sau 30 phút không thao tác. Tiến độ đã lưu theo tài khoản.';
  fetch(SB_URL + '/auth/v1/logout', { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + sess.access_token } }).catch(() => {});
  try { localStorage.removeItem('hoc-hop-nhat-tien-do-v31'); } catch (e) {}
  dropSess();
  if (!reload) { document.querySelector('#cong .cong-tb').textContent = tb; return; }
  try { sessionStorage.setItem('cong-tb', tb); } catch (e) {}
  location.reload();
}
function xetNghi() {
  if (SB_ON && sess && Date.now() - Math.max(lastAct, docAct()) > IDLE_MS) tuDangXuat(true);
}
['click', 'keydown', 'scroll', 'touchstart', 'input'].forEach(t => addEventListener(t, ghiAct, { passive: true, capture: true }));
setInterval(xetNghi, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) xetNghi(); });
// Mo lai trang sau qua lau thi dang xuat ngay, chua cho xem noi dung
if (SB_ON && sess && docAct() && Date.now() - docAct() > IDLE_MS) tuDangXuat(false);
else { lastAct = 0; ghiAct(); }
//--- Ket thuc sua Ngo Ba Hung 2026-11-16 (v44) ---*
if (!SB_ON) moTrang();
else if (!sess) khoaTrang();
else if (sess.expires_at < Date.now()) freshSess().catch(() => {});
// Cho trang dung xong moi xet, vi khung #acct cua trang bai hoc nam sau doan script nay
document.addEventListener('DOMContentLoaded', nutDangXuat);
