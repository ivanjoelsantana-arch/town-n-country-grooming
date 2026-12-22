import {execSync} from 'node:child_process'; import {writeFileSync} from 'node:fs';
const W0=1440,H0=1440; const raw=execSync(`ffmpeg -loglevel error -i ../ig/060.jpg -vf "gblur=sigma=0.8" -f rawvideo -pix_fmt rgb24 -`,{maxBuffer:1e8});
const px=(x,y)=>{x=Math.max(0,Math.min(W0-1.01,x));y=Math.max(0,Math.min(H0-1.01,y));const xi=x|0,yi=y|0,fx=x-xi,fy=y-yi;const g=(a,b)=>{const i=(b*W0+a)*3;return raw[i]-raw[i+1]};return (g(xi,yi)*(1-fx)+g(xi+1,yi)*fx)*(1-fy)+(g(xi,yi+1)*(1-fx)+g(xi+1,yi+1)*fx)*fy};
const pts=(process.argv[2]?JSON.parse(process.argv[2]):[[508,133],[1005,189],[733,453],[309,392]]);
const W=900,H=1100; const tgt=[[0,0],[W,0],[W/2,H/2],[-W/2,H/2]];
// solve homography tgt->src
const A=[],b=[];tgt.forEach(([x,y],i)=>{const[u,v]=pts[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)});
for(let i=0;i<8;i++){let p=i;for(let r=i+1;r<8;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];for(let r=0;r<8;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let c=i;c<8;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i]}}
const h=b.map((v,i)=>v/A[i][i]);const map=(x,y)=>{const d=h[6]*x+h[7]*y+1;return[(h[0]*x+h[1]*y+h[2])/d,(h[3]*x+h[4]*y+h[5])/d]};
const S=2,w=W*S,hh=H*S,out=Buffer.alloc(w*hh);
for(let j=0;j<hh;j++)for(let i=0;i<w;i++){let x=i/S,y=j/S; if(y>=H/2){y-=H/2;x+=W/2} x=((x%W)+W)%W; if(x>W/2)x=W-x; const[u,v]=map(x,y); out[j*w+i]=px(u,v)>48?0:255}
writeFileSync('dam.pgm',Buffer.concat([Buffer.from(`P5 ${w} ${hh} 255\n`),out]));
execSync('ffmpeg -y -loglevel error -i dam.pgm -vf "gblur=sigma=3,lutyuv=y=\'if(gt(val,128),255,0)\',format=gray" -c:v pgm -f image2 dam2.pgm && potrace dam2.pgm -s -k 0.5 -t 40 -a 1.2 -O 1 -o dam.svg && ffmpeg -y -loglevel error -i dam2.pgm -vf "scale=600:-1,tile=1x1" dam-prev.png');
writeFileSync('dam.html','<body style="margin:0;height:900px;background:#d9d6da url(dam.svg) 0 0/420px auto">');
