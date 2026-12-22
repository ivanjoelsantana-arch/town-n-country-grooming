import {readFileSync} from 'node:fs';
// parse potrace svg -> absolute path objects w/ bbox in output px
export function load(file){
  const s=readFileSync(file,'utf8');
  const t=s.match(/translate\(([\d.-]+),([\d.-]+)\) scale\(([\d.-]+),([\d.-]+)\)/).slice(1).map(Number);
  return [...s.matchAll(/<path d="([^"]+)"/g)].map(m=>{
    const tok=m[1].match(/[a-zA-Z]|-?[\d.]+/g); let i=0,cx=0,cy=0,sx=0,sy=0,cmd='';const segs=[];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    const P=(x,y)=>{const X=x*t[2]+t[0],Y=y*t[3]+t[1];x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);return [X,Y]};
    const n=()=>+tok[i++];
    while(i<tok.length){ if(/[a-zA-Z]/.test(tok[i]))cmd=tok[i++];
      if(cmd==='M'){cx=n();cy=n();sx=cx;sy=cy;segs.push(['M',P(cx,cy)]);cmd='L'}
      else if(cmd==='m'){cx+=n();cy+=n();sx=cx;sy=cy;segs.push(['M',P(cx,cy)]);cmd='l'}
      else if(cmd==='l'){cx+=n();cy+=n();segs.push(['L',P(cx,cy)])}
      else if(cmd==='L'){cx=n();cy=n();segs.push(['L',P(cx,cy)])}
      else if(cmd==='c'){const a=[n(),n(),n(),n(),n(),n()];segs.push(['C',P(cx+a[0],cy+a[1]),P(cx+a[2],cy+a[3]),P(cx+a[4],cy+a[5])]);cx+=a[4];cy+=a[5]}
      else if(cmd==='z'||cmd==='Z'){segs.push(['Z']);cx=sx;cy=sy}
      else throw new Error(cmd)}
    return {segs,x0,y0,x1,y1};
  });
}
export const toD=(paths,f)=>paths.map(p=>p.segs.map(s=>s[0]+s.slice(1).map(q=>f(q).map(v=>+v.toFixed(1)).join(' ')).join(' ')).join('')).join('');
