#!/bin/zsh
# brand/assets.sh : photos/ -> work/town-n-country/assets (webp). Re-run only when a photo changes.
cd "$(dirname "$0")/.."; setopt null_glob
A="work/town-n-country/assets"; T="work/tmp"; mkdir -p "$A/reel" "$T"
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
webp(){ cwebp -quiet -q "${3:-80}" "$1" -o "$2"; }
# hero: crop off the shelf above the tub, enlarge for full-bleed
ffmpeg -y -loglevel error -i photos/tub-frenchie.jpg -vf "crop=1440:1452:0:348,scale=2000:-2:flags=lanczos,unsharp=5:5:0.45" "$T/hero.png"
webp "$T/hero.png" "$A/hero.webp" 78
ffmpeg -y -loglevel error -i photos/tub-frenchie.jpg -vf "crop=1440:1452:0:348,scale=1000:-2:flags=lanczos" "$T/hero-s.png"; webp "$T/hero-s.png" "$A/hero-s.webp" 78
# story portrait: lift the dog out of its Christmas costume (hat brim, collar) and fade to black
ffmpeg -y -loglevel error -i photos/portrait-doodle.jpg -vf "crop=1300:740:100:60,format=gbrp,geq=r='r(X,Y)*(if(lt(X,700)*lt(Y,240)+lt(X,372)*lt(Y,390),clip((r(X,Y)/(b(X,Y)+1)-1.22)/0.35,0,1),1))*(if(lt(X,700)*lt(Y,90)+gt(X,850)*lt(Y,285),clip((g(X,Y)/(r(X,Y)+1)-0.42)/0.14,0,1),1))*(1-clip((Y-590)/110,0,1))*clip((hypot(X-440,Y-55)-105)/160,0,1)*if(lt(X,1000),clip((hypot(X-892,Y-205)-38)/70,0,1),1)*if(lt(X,700),clip((Y-52)/14,0,1),1)':g='g(X,Y)*(if(lt(X,700)*lt(Y,240)+lt(X,372)*lt(Y,390),clip((r(X,Y)/(b(X,Y)+1)-1.22)/0.35,0,1),1))*(if(lt(X,700)*lt(Y,90)+gt(X,850)*lt(Y,285),clip((g(X,Y)/(r(X,Y)+1)-0.42)/0.14,0,1),1))*(1-clip((Y-590)/110,0,1))*clip((hypot(X-440,Y-55)-105)/160,0,1)*if(lt(X,1000),clip((hypot(X-892,Y-205)-38)/70,0,1),1)*if(lt(X,700),clip((Y-52)/14,0,1),1)':b='b(X,Y)*(if(lt(X,700)*lt(Y,240)+lt(X,372)*lt(Y,390),clip((r(X,Y)/(b(X,Y)+1)-1.22)/0.35,0,1),1))*(if(lt(X,700)*lt(Y,90)+gt(X,850)*lt(Y,285),clip((g(X,Y)/(r(X,Y)+1)-0.42)/0.14,0,1),1))*(1-clip((Y-590)/110,0,1))*clip((hypot(X-440,Y-55)-105)/160,0,1)*if(lt(X,1000),clip((hypot(X-892,Y-205)-38)/70,0,1),1)*if(lt(X,700),clip((Y-52)/14,0,1),1)'" "$T/story.png"
ffmpeg -y -loglevel error -i "$T/story.png" -vf "eq=gamma=1.12:saturation=1.03,scale=1500:-2:flags=lanczos,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='clip((max(max(r(X,Y),g(X,Y)),b(X,Y))-14)*7,0,255)'" "$T/story2.png"; cwebp -quiet -q 80 "$T/story2.png" -o "$A/story.webp"
ffmpeg -y -loglevel error -i photos/michelle-certificates.jpg -vf "crop=1536:1410:0:262,scale=1400:-2" "$T/cert.png"; webp "$T/cert.png" "$A/michelle-certificates.webp" 78
# everything else, two sizes
one(){ local f="$1" n=$(basename "$1" .jpg)
 [[ "$A/$n-s.webp" -nt "$f" ]] && return   # already up to date
 ffmpeg -y -loglevel error -i "$f" -vf "scale='min(1200,iw)':-2:flags=lanczos" "$T/$n.png"; webp "$T/$n.png" "$A/$n.webp" 78
 ffmpeg -y -loglevel error -i "$f" -vf "scale=640:-2:flags=lanczos" "$T/$n-s.png"; webp "$T/$n-s.png" "$A/$n-s.webp" 76; }
i=0; for f in photos/*.jpg; do case $(basename "$f" .jpg) in tub-frenchie|portrait-doodle|michelle-certificates) continue;; esac
 one "$f" & (( ++i % 4 == 0 )) && wait; done; wait
# makeover reel -> scrub frames
ffmpeg -y -loglevel error -ss 1.1 -i photos/makeover-reel.mp4 -vf "fps=14,crop=720:980:0:150,scale=640:-2:flags=lanczos" "$T/r_%03d.png"
for f in "$T"/r_*.png; do webp "$f" "$A/reel/$(basename "$f" .png | sed 's/r_//').webp" 72; done
# damask wallpaper: three tints, transparent
for t in "blush:#e9a9bd" "rasp:#6e1039" "ink:#4a3040"; do n=${t%%:*}; c=${t#*:}
 sed "s/<svg /<svg style=\"display:block\" fill=\"$c\" /;s/fill=\"#000\"/fill=\"$c\"/g;s/fill=\"black\"/fill=\"$c\"/g;s/#000000/$c/g" brand/damask-tile.svg > "$T/dam-$n.svg"
 printf '<body style="margin:0;background:transparent"><img src="dam-%s.svg" width=675 height=825 style="display:block">' $n > "$T/dam-$n.html"
 "$CH" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --default-background-color=00000000 --screenshot="$PWD/$T/dam-$n.png" --window-size=675,825 "file://$PWD/$T/dam-$n.html" 2>/dev/null
 cwebp -quiet -q 40 -alpha_q 60 "$T/dam-$n.png" -o "$A/damask-$n.webp"; done
ls "$A/reel" | wc -l; du -sh "$A"; ls -la "$A" | awk '{print $5,$9}'
