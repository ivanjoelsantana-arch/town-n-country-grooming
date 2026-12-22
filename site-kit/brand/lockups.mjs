// node brand/lockups.mjs  -> writes the logo set into ../logo
import * as A from '../templates/logo-art.mjs'; import {writeFileSync,mkdirSync} from 'node:fs'; import {fileURLToPath} from 'node:url';
const INK='#1b1418',RASP='#c2356f',PORC='#fff7f9',PINK='#f191b4';
const OUT=fileURLToPath(new URL('../../logo',import.meta.url)); mkdirSync(OUT,{recursive:true});
const halo=`<filter id="halo" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feGaussianBlur in="d" stdDeviation="1.6" result="b"/><feComponentTransfer in="b" result="t"><feFuncA type="linear" slope="6" intercept="-2"/></feComponentTransfer><feFlood flood-color="#fff"/><feComposite in2="t" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
const svg=(vb,body,dark)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="Town N’ Country Grooming &amp; Pet Supplies"><title>Town N’ Country Grooming &amp; Pet Supplies</title>${A.defs.replace('</defs>',(dark?halo:'')+'</defs>')}${body}</svg>`;
const g=(o,dark)=>`<g${dark?' filter="url(#halo)"':''}>${A.art(o)}</g>`;
for(const dark of [false,true]){const c=dark?PORC:INK,t=dark?PINK:RASP,s=dark?'-on-dark':'';const k=1.5,ty=100;
 writeFileSync(`${OUT}/logo-horizontal${s}.svg`,svg('0 0 2810 720',`<g transform="translate(-10 62)">${g({},dark)}</g><g transform="translate(1290 ${ty}) scale(${k})" fill="${c}"><path d="${A.townD}"/></g><g transform="translate(1570 ${ty+A.TH*k+50}) scale(.94)" fill="${t}"><path d="${A.tagD}"/></g>`,dark));
 writeFileSync(`${OUT}/logo-stacked${s}.svg`,svg('0 0 1320 1130',`<g transform="translate(24 62)">${g({},dark)}</g><g transform="translate(60 750) scale(1.2)" fill="${c}"><path d="${A.townD}"/></g><g transform="translate(300 ${750+A.TH*1.2+18}) scale(.72)" fill="${t}"><path d="${A.tagD}"/></g>`,dark));
 writeFileSync(`${OUT}/logo-mark${s}.svg`,svg('240 -50 950 680',g({float:false,mark:true},dark),dark));
 writeFileSync(`${OUT}/wordmark${s}.svg`,svg(`0 0 1000 ${Math.ceil(A.TH)}`,`<path d="${A.townD}" fill="${c}"/>`,false).replace(/<defs>.*?<\/defs>/s,''));
}
writeFileSync(`${OUT}/favicon.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220"><defs><clipPath id="c"><rect width="220" height="220" rx="52"/></clipPath></defs><g clip-path="url(#c)"><rect width="220" height="220" fill="#f6c3d3"/><g transform="translate(-452 -92) scale(1.22)">${A.dog1}</g></g></svg>`);
