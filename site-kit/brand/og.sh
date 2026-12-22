#!/bin/zsh
# brand/og.sh : the 1200x630 picture that shows when the site is shared
cd "$(dirname "$0")/.."; A="$PWD/work/town-n-country/assets"; mkdir -p work/tmp
cat > work/tmp/og.html <<H
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;1,6..96,400&display=block"><body style="margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:#fbe4ea">
<div style="position:absolute;inset:0;background:url('file://$A/damask-blush.webp') 50% 0/330px;opacity:.34"></div>
<img src="file://$PWD/../logo/logo-horizontal.svg" style="position:absolute;left:50px;top:44px;width:560px">
<p style="position:absolute;left:62px;top:240px;margin:0;font:400 92px/.98 'Bodoni Moda';font-variation-settings:'opsz' 24;letter-spacing:-.03em;color:#231a1f">Picky about<br>who grooms<br>your dog? <i style="color:#c2356f">Good.</i></p>
<div style="position:absolute;right:66px;top:52px;width:404px;height:640px;padding:12px;box-sizing:border-box;background:#fff;border-radius:202px 202px 0 0;box-shadow:0 20px 50px #7a164455"><img src="file://$A/hero.webp" style="width:100%;height:100%;object-fit:cover;object-position:33% 14%;border-radius:190px 190px 0 0"></div></body>
H
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --virtual-time-budget=4000 --screenshot="$PWD/work/tmp/og.png" --window-size=1200,630 "file://$PWD/work/tmp/og.html" 2>/dev/null
ffmpeg -y -loglevel error -i work/tmp/og.png -q:v 3 "$A/og.jpg"
