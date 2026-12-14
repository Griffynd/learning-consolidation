# Sinh file PowerPoint cho tung bo slide trong slide/bo-slide.json (build.py tao tu src/slide.json + ly-thuyet.js), ghi vao thu muc slide\<id>.pptx
# Tao boi: Ngo Ba Hung - Ngay: 2026-12-03 (v51)
# Can PowerPoint tren may. Chay:  .\tao-slide.ps1            (chi cac bo co noi dung doi; phat-hanh.ps1 goi lenh nay)
#                                 .\tao-slide.ps1 -TatCa     (sinh lai tat ca)
#                                 .\tao-slide.ps1 -Bo tong-quan
# Ma noi dung tung bo luu o slide\ma-slide.txt de biet bo nao doi.
param([string]$Bo = "", [switch]$TatCa)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

function Mau([string]$hex) { $r = [Convert]::ToInt32($hex.Substring(1,2),16); $g = [Convert]::ToInt32($hex.Substring(3,2),16); $b = [Convert]::ToInt32($hex.Substring(5,2),16); return $r + 256*$g + 65536*$b }
$THONG = Mau "#123B31"; $THONG_NHAT = Mau "#E4EFE7"; $MUC = Mau "#16302A"; $MUC_NHAT = Mau "#55675F"; $TRANG = Mau "#FFFFFF"; $NHAT_TREN = Mau "#C9DCD1"
$NO = Mau "#1D4E89"; $CO = Mau "#A5322A"; $KE = Mau "#D5DED8"; $SO_BIA = Mau "#1E5246"; $KE_BIA = Mau "#2C5F52"   # v51b
$W = 960; $H = 540; $FONT = "Segoe UI"   # Be Vietnam Pro chi dung tren web; may hoc vien chua chac co font nay
function Vach($sl, $y, $mau) { $l = $sl.Shapes.AddLine(60, $y, 900, $y); $l.Line.ForeColor.RGB = $mau; $l.Line.Weight = 0.75 }

function Chu($sl, $x, $y, $w, $h, [string]$text, $co, $mau, [bool]$dam = $false) {
  $s = $sl.Shapes.AddTextbox(1, $x, $y, $w, $h)
  $tr = $s.TextFrame.TextRange; $tr.Text = $text
  $tr.Font.Name = $FONT; $tr.Font.Size = $co; $tr.Font.Color.RGB = $mau; $tr.Font.Bold = [int]$dam
  $s.TextFrame.WordWrap = -1
  return $s
}

$json = Get-Content (Join-Path $PSScriptRoot "slide/bo-slide.json") -Raw -Encoding UTF8 | ConvertFrom-Json
$fMa = Join-Path $PSScriptRoot "slide\ma-slide.txt"
$ma = @{}; if (Test-Path $fMa) { Get-Content $fMa | ForEach-Object { $x = $_ -split ' '; $ma[$x[0]] = $x[1] } }
$sha = [System.Security.Cryptography.SHA1]::Create()
function MaBo($bs) { -join ($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes(($bs | ConvertTo-Json -Depth 10 -Compress))) | ForEach-Object { $_.ToString("x2") }) }
$can = @($json.bo | Where-Object { (-not $Bo -or $_.id -eq $Bo) -and ($TatCa -or $Bo -or $ma[$_.id] -ne (MaBo $_) -or -not (Test-Path "slide\$($_.id).pptx")) })
if ($can.Count -eq 0) { Write-Host "Slide PowerPoint da moi nhat, khong can sinh lai."; exit 0 }
$app = New-Object -ComObject PowerPoint.Application
try {
  foreach ($bs in $can) {
    $p = $app.Presentations.Add(0)
    $p.PageSetup.SlideWidth = $W; $p.PageSetup.SlideHeight = $H
    $tong = $bs.slide.Count + 1

    # Sua boi Ngo Ba Hung - Ngay: 2026-12-03 (v51b): cung thiet ke voi slide.html
    # Bia: so bai lon goc phai, ten bai duoi trai
    $sl = $p.Slides.Add(1, 12)
    $sl.FollowMasterBackground = 0; $sl.Background.Fill.ForeColor.RGB = $THONG
    if ($bs.so) {
      $o = Chu $sl 440 -40 480 300 ("{0:D2}" -f [int]$bs.so) 230 $SO_BIA $true
      $o.TextFrame.TextRange.ParagraphFormat.Alignment = 3
    }
    Chu $sl 60 290 760 110 ($bs.ten -replace '^Bài \d+: ', '') 44 $TRANG $true | Out-Null
    Chu $sl 60 400 760 30 $bs.phu 18 $NHAT_TREN | Out-Null
    Vach $sl 452 $KE_BIA
    Chu $sl 60 460 600 24 "Học hợp nhất báo cáo tài chính" 11 $NHAT_TREN | Out-Null

    $i = 1
    foreach ($s in $bs.slide) {
      $i++
      $sl = $p.Slides.Add($i, 12)
      Chu $sl 60 34 840 56 $s.t 32 $THONG $true | Out-Null
      $y = 112
      if ($s.buoc) {
        $n = $s.buoc.Count; $bw = 840 / $n
        for ($k = 0; $k -lt $n; $k++) {
          $x = 60 + $k * $bw
          $v = $sl.Shapes.AddLine($x, $y, $x + $bw - 14, $y); $v.Line.ForeColor.RGB = $THONG; $v.Line.Weight = 3
          Chu $sl ($x - 7) ($y + 6) ($bw - 10) 40 "$($k + 1)" 26 $THONG $true | Out-Null
          Chu $sl ($x - 7) ($y + 46) ($bw - 14) 50 $s.buoc[$k] 15 $MUC $true | Out-Null
        }
        $y += 116
      }
      if ($s.y -and $s.t -eq 'Ý chính') {
        $tb = Chu $sl 82 ($y + 6) 640 300 $s.y[0] 26 $MUC
        $tb.TextFrame.TextRange.ParagraphFormat.SpaceWithin = 1.15
        $bar = $sl.Shapes.AddShape(1, 60, $y + 12, 4, $tb.TextFrame.TextRange.BoundHeight); $bar.Fill.ForeColor.RGB = $THONG; $bar.Line.Visible = 0
      } elseif ($s.y) {
        $tb = Chu $sl 60 $y 760 (440 - $y) ($s.y -join "`r") 19 $MUC
        $pf = $tb.TextFrame.TextRange.ParagraphFormat
        $pf.Bullet.Visible = -1; $pf.Bullet.Type = 1; $pf.Bullet.Character = 9632; $pf.Bullet.Font.Color.RGB = $THONG; $pf.Bullet.RelativeSize = 0.6
        $pf.SpaceAfter = 10; $pf.SpaceWithin = 1.1
        $tb.TextFrame.Ruler.Levels(1).FirstMargin = 0; $tb.TextFrame.Ruler.Levels(1).LeftMargin = 22
        for ($k = 1; $k -le $tb.TextFrame.TextRange.Paragraphs().Count; $k++) {      # dam "Câu 1." va "Căn cứ:"
          $pr = $tb.TextFrame.TextRange.Paragraphs($k)
          $m = [regex]::Match($pr.Text, '^(Câu \d+[.:]|Căn cứ:)')
          if ($m.Success) { $c = $pr.Characters(1, $m.Length); $c.Font.Bold = 1; $c.Font.Color.RGB = $THONG }
        }
        $y += $tb.TextFrame.TextRange.BoundHeight + 18
      }
      if ($s.bt) {
        foreach ($e in $s.bt) {      # so nhat ky: No xanh, Co do thut vao
          if ($e.ten) { Chu $sl 60 $y 760 22 $e.ten 13 $MUC_NHAT $true | Out-Null; $y += 22 }
          foreach ($v in $e.no) { Chu $sl 60 $y 40 26 "Nợ" 17 $NO $true | Out-Null; Chu $sl 100 $y 720 26 $v 17 $MUC | Out-Null; $y += 27 }
          foreach ($v in $e.co) { Chu $sl 100 $y 40 26 "Có" 17 $CO $true | Out-Null; Chu $sl 140 $y 680 26 $v 17 $MUC | Out-Null; $y += 27 }
          $y += 14
        }
      }
      if ($s.bang) {
        $d = $s.bang.dong.Count + 1; $c = $s.bang.cot.Count
        $t = $sl.Shapes.AddTable($d, $c, 60, $y, 840, $(if ($d -gt 8) { 22 } else { 30 }) * $d).Table
        $t.Columns(1).Width = 840 * 0.45                                  # cot dau la ten, rong hon
        $soCot = @(for ($k = 0; $k -lt $c; $k++) { $k -gt 0 -and -not ($s.bang.dong | Where-Object { [string]$_[$k] -notmatch '^[\d.,()–\s]*$' }) })   # v53b (Ngo Ba Hung)
        for ($k = 2; $k -le $c; $k++) { $t.Columns($k).Width = 840 * 0.55 / ($c - 1) }
        if ($s.bang.rong) { for ($k = 1; $k -le $c; $k++) { $t.Columns($k).Width = [single](840 * [double]$s.bang.rong[$k - 1]) } }   # v121 (Ngo Ba Hung 2026-12-14): do rong cot rieng cua bang, tong = 1
        for ($r = 1; $r -le $d; $r++) {
          for ($k = 1; $k -le $c; $k++) {
            $cl = $t.Cell($r, $k); $o = $cl.Shape
            $o.TextFrame.TextRange.Text = if ($r -eq 1) { $s.bang.cot[$k - 1] } else { [string]$s.bang.dong[$r - 2][$k - 1] }
            $o.TextFrame.TextRange.Font.Name = $FONT; $o.TextFrame.TextRange.Font.Size = $(if ($d -gt 8) { 12 } else { 15 })   # v53b: bang dai chu nho
            if ($d -gt 8) { $o.TextFrame.MarginTop = 2; $o.TextFrame.MarginBottom = 2 }
            $o.TextFrame.TextRange.Font.Bold = [int]($r -eq 1)
            $o.TextFrame.TextRange.Font.Color.RGB = if ($r -eq 1) { $MUC_NHAT } else { $MUC }
            $o.Fill.Visible = 0; $o.TextFrame.MarginLeft = 0
            foreach ($bien in 1, 2, 4) { $cl.Borders($bien).Transparency = 1 }   # chi giu ke duoi
            $cl.Borders(3).ForeColor.RGB = if ($r -eq 1) { $THONG } else { $KE }
            $cl.Borders(3).Weight = [single]$(if ($r -eq 1) { 2 } else { 0.75 })
            if ($soCot[$k - 1]) { $o.TextFrame.TextRange.ParagraphFormat.Alignment = 3; $o.TextFrame.MarginRight = 0 }   # v53b: cot so can phai
          }
        }
      }
      Vach $sl 482 $KE
      Chu $sl 60 488 600 22 $bs.ten 11 $MUC_NHAT | Out-Null
      $so = Chu $sl 780 488 120 22 "$i / $tong" 11 $MUC_NHAT
      $so.TextFrame.TextRange.ParagraphFormat.Alignment = 3
    }
    #--- Ket thuc sua Ngo Ba Hung 2026-12-03 (v51b) ---*
    $ra = Join-Path $PSScriptRoot ("slide\" + $bs.id + ".pptx")
    $p.SaveAs($ra, 24)   # 24 = ppSaveAsOpenXMLPresentation
    $p.Close()
    Write-Host "Da ghi $ra ($tong slide)"
    $ma[$bs.id] = MaBo $bs
  }
} finally {
  # v53b (Ngo Ba Hung): file hay bi tien trinh khac giu tam (quet virus/dong bo) ngay sau khi sinh pptx -> thu lai toi 10 lan
  $dong = [string[]]($ma.Keys | Sort-Object | ForEach-Object { "$_ $($ma[$_])" })
  for ($lan = 1; $lan -le 10; $lan++) { try { [IO.File]::WriteAllLines($fMa, $dong); break } catch { if ($lan -eq 10) { throw }; Start-Sleep -Milliseconds 500 } }
  $app.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($app) | Out-Null
}
