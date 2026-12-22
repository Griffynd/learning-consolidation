# Ghep src/ thanh hoc-hop-nhat.html va index.html (hai file web phat hanh).
# Tao boi: Ngo Ba Hung - Ngay: 2026-11-11
# Chay: python build.py           -> ghi file ra thu muc repo
#       python build.py --check   -> chi so sanh, khong ghi; sai thi thoat ma 1
import json, os, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')


def doc(ten):
    with open(os.path.join(SRC, ten), encoding='utf-8') as f:
        return f.read().replace('\r\n', '\n')


def build():
    du_lieu = json.loads(doc('du-lieu.json'))
    js = 'const D = ' + json.dumps(du_lieu, ensure_ascii=False) + ';\n' + doc('ly-thuyet.js') + doc('nguon.js') + doc('nguon-nang-cao.js') + doc('bai-hoc.js')  # v41: them ly thuyet co ban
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
    # Sua boi Ngo Ba Hung - Ngay: 2026-12-03 (v51): them trang slide.html tu src/slide.json
    # v131 (Ngo Ba Hung 2026-12-22): bo slide tung bai, chi con Tong quan va Huong dan hoc
    bo = {'bo': json.loads(doc('slide.json'))['bo']}
    bo_json = json.dumps(bo, ensure_ascii=False)
    slide = cong(doc('slide.html').replace('{{JS}}', 'const S = ' + bo_json + ';\n' + doc('slide.js'), 1))
    return {'hoc-hop-nhat.html': cong(trang), 'index.html': cong(doc('index.html')), 'slide.html': slide,
            'slide/bo-slide.json': bo_json + '\n'}   # tao-slide.ps1 doc file nay de sinh .pptx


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
