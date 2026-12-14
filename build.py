# Ghep src/ thanh hoc-hop-nhat.html va index.html (hai file web phat hanh).
# Tao boi: Ngo Ba Hung - Ngay: 2026-11-11
# Chay: python build.py           -> ghi file ra thu muc repo
#       python build.py --check   -> chi so sanh, khong ghi; sai thi thoat ma 1
import ast, json, os, re, sys  # v51: ast, re de doc ly thuyet cho slide

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')


def doc(ten):
    with open(os.path.join(SRC, ten), encoding='utf-8') as f:
        return f.read().replace('\r\n', '\n')


def build():
    du_lieu = json.loads(doc('du-lieu.json'))
    js = 'const D = ' + json.dumps(du_lieu, ensure_ascii=False) + ';\n' + doc('ly-thuyet.js') + doc('nguon.js') + doc('nguon-nang-cao.js') + doc('bai-hoc.js')  # v41: them ly thuyet co ban
    js = 'const AH = ' + json.dumps(json.loads(doc('anh-huong.json')), ensure_ascii=False) + ';\n' + js  # v53b (Ngo Ba Hung): bang anh huong BS, PL bai Phu luc 3
    js = 'const DD = ' + json.dumps(json.loads(doc('dan-dat.json')), ensure_ascii=False) + ';\n' + js  # v59 (Ngo Ba Hung 2026-12-03): loi dan dat but toan
    js = 'const DDB = ' + json.dumps(json.loads(doc('dan-dat-bai.json')), ensure_ascii=False) + ';\n' + js  # v59b: loi dan dat but toan bai tinh huong rieng
    trang = doc('trang.html').replace('{{CSS}}', doc('giao-dien.css'), 1).replace('{{JS}}', js, 1)
    # Sua boi Ngo Ba Hung - Ngay: 2026-11-12 (v40): cong dang nhap cho ca hai trang
    # Script nho trong <head> an trang ngay tu dau neu chua dang nhap, tranh loe noi dung.
    dau = ("<script>try{if(!JSON.parse(localStorage.getItem('hoc-hop-nhat-phien')))throw 0}"
           "catch(e){document.documentElement.classList.add('khoa')}</script>\n"
           "<style>\n" + doc('dang-nhap.css') + "</style>")
    than = '<script>\n' + doc('dang-nhap.js') + '</script>'
    cong = lambda t: t.replace('{{CONG_DAU}}', dau, 1).replace('{{CONG_THAN}}', than, 1)
    #--- Ket thuc sua Ngo Ba Hung 2026-11-12 (v40) ---*
    # Sua boi Ngo Ba Hung - Ngay: 2026-12-03 (v51): them trang slide.html tu src/slide.json + slide tung bai
    bo = {'bo': json.loads(doc('slide.json'))['bo'] + slide_bai()}
    bo_json = json.dumps(bo, ensure_ascii=False)
    slide = cong(doc('slide.html').replace('{{JS}}', 'const S = ' + bo_json + ';\n' + doc('slide.js'), 1))
    return {'hoc-hop-nhat.html': cong(trang), 'index.html': cong(doc('index.html')), 'slide.html': slide,
            'slide/bo-slide.json': bo_json + '\n'}   # tao-slide.ps1 doc file nay de sinh .pptx


def slide_bai():
    # Moi bai mot bo slide, lay tu LY_THUYET (ly-thuyet.js) va MCQ (bai-hoc.js) de slide luon khop web.
    lt = doc('ly-thuyet.js')
    lt = lt[lt.index('const LY_THUYET = ') + 18:lt.index('\n};\n') + 2]
    LT = ast.literal_eval(re.sub(r'^(\s+)(y|n|b|c):', r"\1'\2':", lt, flags=re.M))
    bh = doc('bai-hoc.js')
    MCQ = json.loads(re.search(r'^const MCQ = (\{.*\});$', bh, re.M).group(1))
    ten_tk = {a['ma']: a['ten'] for a in json.loads(doc('du-lieu.json'))['tai_khoan']}
    AH = json.loads(doc('anh-huong.json'))  # v53b
    THEM = json.loads(doc('slide-them.json'))  # v121 (Ngo Ba Hung 2026-12-14): slide vi du rieng tung bai, khoa la ten bai
    ds, nhom = [], 'Phần cơ bản'
    for g, t in re.findall(r"^  \{ (?:g: '([^']*)', )?t: '([^']+)'", bh[bh.index('const LESSONS = ['):], re.M):
        nhom = g or nhom
        x, n = LT.get(t), len(ds) + 1
        if not x:
            raise SystemExit('Bai "%s" chua co ly thuyet trong ly-thuyet.js' % t)
        s = [{'t': 'Ý chính', 'y': [x['y']]}]
        nt = x['n']; k = (len(nt) + 1) // 2 if len(nt) > 3 else len(nt)
        for i in range(0, len(nt), k):
            s.append({'t': 'Nguyên tắc' + (' (tiếp)' if i else ''), 'y': nt[i:i + k]})
        if x.get('b'):
            s.append({'t': 'Bút toán khung', 'bt': [but_toan(b, ten_tk) for b in x['b']]})
        # Sua boi Ngo Ba Hung - Ngay: 2026-12-03 (v53b): them 2 slide bang anh huong BS, PL neu bai co
        if t in AH:
            for g in AH[t]['bang']:
                s.append({'t': g['slide'], 'bang': {'cot': g['cot'], 'dong': [[o if j == 0 else so_vn(o) for j, o in enumerate(d)] for d in g['dong']]}})
        #--- Ket thuc sua Ngo Ba Hung 2026-12-03 (v53b) ---*
        s += THEM.pop(t, [])  # v121
        q = MCQ.get(t, [])
        if q:
            s.append({'t': 'Tự kiểm tra', 'y': ['Câu %d. %s' % (i + 1, c['q']) for i, c in enumerate(q)]})
            s.append({'t': 'Đáp án', 'y': ['Câu %d: %s. %s' % (i + 1, c['o'][c['c']][0], re.sub(r'^Đúng\.\s*', '', c['o'][c['c']][1])) for i, c in enumerate(q)]})
        s.append({'t': 'Căn cứ và học tiếp', 'y': ['Căn cứ: ' + x['c'], 'Học bài %d trên web để làm bài tập với số liệu của tập đoàn mẫu.' % n]})
        ds.append({'id': 'bai-%02d' % n, 'ten': 'Bài %d: %s' % (n, t), 'so': n, 'phu': nhom, 'slide': s})
    if THEM:
        raise SystemExit('slide-them.json co ten bai khong ton tai: ' + ', '.join(THEM))  # v121
    return ds


def so_vn(o):
    # v53b (Ngo Ba Hung): so kieu web - 54.200; 174,8; so am trong ngoac; o trong giu trong
    if not isinstance(o, (int, float)):
        return o
    # v74 (Ngo Ba Hung 2026-12-03): lam tron toi da 2 chu so thap phan; sua dau phan cach kieu VN (v64 de nham phan replace vao chu thich)
    t = '{:,.2f}'.format(abs(o)).rstrip('0').rstrip('.').replace(',', ' ').replace('.', ',').replace(' ', '.')
    return '(%s)' % t if o < 0 else ('–' if o == 0 else t)


def but_toan(b, ten_tk):
    # "Ten: Nợ A, Nợ B / Có C" -> {'ten', 'no': [...], 'co': [...]}; ma tai khoan tran thi them ten tai khoan
    ten, _, bt = b.rpartition(': ')
    no, _, co = bt.partition(' / ')
    tach = lambda p, chu: [v.strip() for v in re.split(r',\s*%s ' % chu, re.sub(r'^%s ' % chu, '', p))]
    them = lambda v: v + ' – ' + ten_tk[v] if v in ten_tk else v
    return {'ten': ten, 'no': [them(v) for v in tach(no, 'Nợ')], 'co': [them(v) for v in tach(co, 'Có')]}
    #--- Ket thuc sua Ngo Ba Hung 2026-12-03 (v51) ---*


def main():
    check = '--check' in sys.argv
    lech = []
    for ten, noi_dung in build().items():
        dich = os.path.join(ROOT, ten)
        if check:
            cu = open(dich, encoding='utf-8').read().replace('\r\n', '\n') if os.path.exists(dich) else None
            if cu != noi_dung:
                lech.append(ten)
        else:
            with open(dich, 'w', encoding='utf-8', newline='\n') as f:
                f.write(noi_dung)
            print('Da ghi', ten)
    if check:
        print('Build khop src/' if not lech else 'Chua build lai sau khi sua src/: ' + ', '.join(lech))
        sys.exit(1 if lech else 0)


if __name__ == '__main__':
    main()
