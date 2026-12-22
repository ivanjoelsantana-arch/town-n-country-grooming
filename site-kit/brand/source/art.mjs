import {load,toD} from './trace-lib.mjs';
const INK='#1b1418', RASP='#c2356f';
// ---------- lettering (their real letterforms) ----------
const town=load('../vec/town.svg').filter(p=>p.y0<460);
const tag=load('../vec/cardline.svg').filter(p=>p.x0>2040&&p.x1<5400&&p.y0<480);
const bb=a=>[Math.min(...a.map(p=>p.x0)),Math.min(...a.map(p=>p.y0)),Math.max(...a.map(p=>p.x1)),Math.max(...a.map(p=>p.y1))];
const tb=bb(town), gb=bb(tag);
export const TW=1000, tk=TW/(tb[2]-tb[0]), TH=(tb[3]-tb[1])*tk;
export const GW=1000, gk=GW/(gb[2]-gb[0]), GH=(gb[3]-gb[1])*gk;
town.sort((a,b)=>a.x0-b.x0); tag.sort((a,b)=>a.x0-b.x0);
export const townLetters=town.map(p=>toD([p],([x,y])=>[(x-tb[0])*tk,(y-tb[1])*tk]));
export const townD=townLetters.join('');
export const tagD=toD(tag,([x,y])=>[(x-gb[0])*gk,(y-gb[1])*gk]);
const mono=load('mono.svg').filter(p=>(p.x1-p.x0)*(p.y1-p.y0)>9000); const mb=bb(mono);
export const monoD=toD(mono,([x,y])=>[637+(x-mb[0])*0.1, 430+(y-mb[1])*0.1]);
// ---------- bubbles: x,y,r,tone ----------
export const inTub=[[381,259,26,'w'],[360,289,24,'w'],[412,277,18,'p'],[419,308,22,'b'],[394,313,11,'w'],[545,219,13,'b'],[589,247,26,'w'],[580,300,21,'p'],[594,323,10,'b'],[645,286,24,'c'],[626,312,18,'p'],[684,274,12,'w'],[648,330,9,'w'],[705,321,18,'c'],[794,309,12,'b'],[855,311,23,'b'],[820,298,21,'p'],[988,311,22,'b'],[1026,275,24,'p'],[1070,291,26,'b'],[1024,306,12,'p'],[1048,315,11,'b']];
export const onHead=[[889,46,16,'c'],[882,69,11,'p'],[935,56,16,'p'],[914,93,23,'w'],[956,85,20,'c']];
export const noseB=[[546,-13,20,'p']];
export const float=[[213,131,22,'w'],[160,161,13,'p'],[364,179,14,'w'],[334,218,12,'w'],[247,238,16,'w'],[455,58,28,'c'],[789,36,26,'c'],[845,40,13,'c'],[1104,95,13,'p'],[808,203,21,'p'],[833,245,13,'w'],[72,396,28,'p'],[191,425,12,'b'],[111,453,13,'w'],[249,450,20,'p'],[141,518,24,'w'],[249,592,22,'p'],[1145,553,30,'w'],[1197,507,21,'p']];
export const onTub=[[356,524,23,'p'],[315,576,29,'w'],[350,608,22,'c'],[504,440,22,'c'],[842,491,24,'c'],[1088,448,22,'p']];
export const bub=(a,cls='')=>a.map(([x,y,r,t])=>`<g class="bb ${cls}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#b-${t})" stroke="${INK}" stroke-width="${r<14?2.4:3}"/><path d="M${(x-r*.55).toFixed(1)} ${(y-r*.18).toFixed(1)}A${(r*.6).toFixed(1)} ${(r*.6).toFixed(1)} 0 0 1 ${(x-r*.12).toFixed(1)} ${(y-r*.58).toFixed(1)}" fill="none" stroke="#fff" stroke-width="${(r*.15).toFixed(1)}" stroke-linecap="round" opacity=".95"/></g>`).join('');
export const defs=`<defs>
<radialGradient id="b-p" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fde4ec"/><stop offset=".55" stop-color="#f3a9c2"/><stop offset="1" stop-color="#df6f9b"/></radialGradient>
<radialGradient id="b-c" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#ffeee9"/><stop offset=".55" stop-color="#f8c3b9"/><stop offset="1" stop-color="#ec968d"/></radialGradient>
<radialGradient id="b-b" cx=".36" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fbe3ea"/><stop offset="1" stop-color="#efb9cb"/></radialGradient>
<radialGradient id="b-w" cx=".36" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".65" stop-color="#fdf1f4"/><stop offset="1" stop-color="#eed3db"/></radialGradient>
<linearGradient id="panel" x1="0" x2="1"><stop offset="0" stop-color="#e0608f"/><stop offset=".2" stop-color="#eb8fb0"/><stop offset=".46" stop-color="#fbe2ea"/><stop offset=".64" stop-color="#f7cfdc"/><stop offset=".86" stop-color="#e67ba2"/><stop offset="1" stop-color="#df6593"/></linearGradient>
<linearGradient id="collar" x1="0" x2="1"><stop offset="0" stop-color="#dc5287"/><stop offset="1" stop-color="#f7bccf"/></linearGradient></defs>`;
// ---------- dogs ----------
export const dog1=`<g class="dog dog1">
<path d="M452 263 L499 243 C526 259 551 281 572 306 L600 345 L452 345Z" fill="${INK}"/>
<ellipse cx="519" cy="297" rx="21.5" ry="29" transform="rotate(-10 519 297)" fill="#fff"/>
<path d="M451 262 Q477 258 499 243" fill="none" stroke="#fff" stroke-width="15"/><path d="M455 262 Q478 257 495 246" fill="none" stroke="${RASP}" stroke-width="6.5" stroke-linecap="round"/>
<path d="M437 124 C434 97 417 75 392 73 C374 72 360 84 361 97 C362 106 376 106 385 100 C400 90 412 104 408 138Z" fill="${INK}"/>
<path d="M369 95 C376 82 396 79 411 91 C424 102 428 115 428 126 L413 133 C416 110 407 88 386 91 C379 93 374 98 369 95Z" fill="#fff"/>
<path d="M484 128 C491 107 507 97 521 98 C541 102 551 124 558 146 C541 141 529 134 520 121 C511 130 506 143 506 158Z" fill="${INK}"/>
<path d="M436 118 C414 125 403 141 401 165 C400 190 398 208 403 222 C411 243 431 251.500 448 251.500 C476 251.500 501 233 505 206 C508 186 504 166 506 150 C506 135 497 125 485 121 C470 116 450 115 436 118Z" fill="${INK}"/>
<ellipse cx="465" cy="184" rx="20.5" ry="27.500" transform="rotate(-6 465 184)" fill="#fff"/><path d="M455 186 Q463 178 471 186" fill="none" stroke="${INK}" stroke-width="4.200" stroke-linecap="round"/>
<path d="M407 183 C408 169 425 164 428 178 C428 186 424 189 421 187 C423 179 414 175 411 185Z" fill="#fff"/>
<ellipse cx="422" cy="210" rx="8.500" ry="7.500" fill="${RASP}"/></g>`;
export const dog2=`<g class="dog dog2">
<path d="M553 20 C572 29 589 34 605 31 C618 19 638 14 660 17 C680 20 692 36 709 38 C719 29 728 16 733 3 C742 18 745 42 738 55 C734 64 724 68 717 66 C722 90 719 115 725 138 L748 180 L757 189 C780 224 796 258 806 291 L820 345 L640 345 L640 258 L668 217 L664 200 C660 184 659 168 655 155 L600 115 L543 68 L531 46Z" fill="#fff" stroke="${INK}" stroke-width="5.500" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M688 31 C702 27 718 24 728 14 C728 29 716 42 703 42 C696 41 691 37 688 31Z" fill="${INK}"/><path d="M717 66 C710 62 704 52 703 41" fill="none" stroke="${INK}" stroke-width="4"/>
<circle cx="640" cy="42" r="10.500" fill="${INK}"/><circle cx="636" cy="39" r="4" fill="#fff"/>
<path d="M667 202 L747 179 L757 188 L675 222Z" fill="url(#collar)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
<ellipse cx="553" cy="20" rx="11.500" ry="9.500" fill="${RASP}"/></g>`;
export const dog3=`<g class="dog dog3">
<path d="M905 116 C925 103 960 101 985 110 C1012 121 1022 146 1040 163 C1054 176 1072 183 1087 190 C1093 206 1086 235 1073 243 C1040 243 1004 227 960 231 L963 270 L976 345 L848 345 C848 315 862 292 859 266 L858 224 C846 204 846 184 855 165 C866 142 884 126 905 116Z" fill="${INK}"/>
<path d="M906 117 C918 111 930 108 939 107 C947 140 944 180 926 205 C917 217 903 222 890 216 C897 214 903 211 906 206 C892 210 880 202 877 189 C872 163 884 137 906 117Z" fill="#fff"/>
<circle cx="993" cy="153" r="11.500" fill="#fff"/><circle cx="988.500" cy="151.500" r="7.500" fill="${INK}"/><circle cx="986" cy="149" r="2.300" fill="#fff"/>
<path d="M856 257 Q912 270 966 266" fill="none" stroke="#fff" stroke-width="18"/><path d="M856 257 Q912 270 966 266" fill="none" stroke="${RASP}" stroke-width="9"/>
<ellipse cx="1089" cy="195" rx="12.500" ry="11.500" fill="${RASP}"/></g>`;
// ---------- tub ----------
export const tubBack=`<path class="tub-back" d="M322 316 C460 338 940 340 1100 314 L1100 348 L322 348Z" fill="#fff"/>`;
export const tubBody=`<g class="tub-body">
<path d="M288 326 C500 362 930 362 1142 328 C1146 430 1132 512 1088 572 Q1066 604 1022 604 L436 604 Q419 603 410 590 C358 520 318 440 296 350Z" fill="#fff"/>
<path d="M297 350 L312 353 C314 392 324 432 339 470 C318 434 301 394 297 350Z" fill="${INK}"/>
<path d="M327 357 C345 440 374 528 412 589 Q420 603 436 603 L1022 603 Q1064 603 1086 571 C1127 512 1144 430 1148 345 C1120 354 1094 361 1062 367 C860 396 560 396 327 357Z" fill="${INK}"/>
<path d="M425 370 C398 370 366 388 364 420 C364 470 384 528 408 566 Q420 588 446 588 L1008 588 C1046 588 1076 566 1092 532 C1108 500 1114 452 1104 418 C1094 384 1062 366 1034 366 C1000 352 900 364 760 368 C620 372 500 364 425 352 L425 370Z" fill="#fff"/>
<path class="panel" d="M425 377 C400 377 374 394 372 422 C372 470 391 524 414 560 Q424 579 448 579 L1004 579 C1040 579 1068 560 1084 528 C1099 498 1105 454 1096 422 C1088 394 1060 377 1032 377 C1000 377 972 382 945 388 C770 412 600 410 425 377Z" fill="url(#panel)"/>
<path d="M425 372 C560 402 800 408 948 383 L946 389 C800 420 560 416 428 389Z" fill="${INK}"/>
<path class="swoosh" d="M604 522 C690 537 760 544 812 540 C862 535 890 497 945 495 C985 494 1012 514 1042 521 C1066 526 1084 518 1104 504 L1092 532 C1074 543 1042 547 1015 536 C985 522 965 512 936 513 C896 515 870 545 815 550 C750 555 680 542 604 522Z" fill="${INK}"/>
<path class="mono" d="${monoD}" fill="${RASP}"/></g>`;
export const rim=`<g class="rim"><path d="M268 318 C300 326 340 325 380 330 C600 347 860 347 1040 327 C1085 322 1130 330 1158 308 C1140 340 1090 346 1040 352 C860 375 600 375 400 351 C345 344 292 340 268 318Z" fill="#fff"/>
<path d="M302 293 C296 304 316 303 316 288 C315 271 294 263 278 272 C262 282 262 302 277 314 C290 325 330 332 380 338" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
<circle cx="304" cy="294" r="10" fill="${INK}"/>
<path d="M1127 297 C1133 308 1114 306 1115 291 C1117 274 1140 267 1154 278 C1168 290 1164 306 1151 315 C1130 328 1090 333 1050 338" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
<circle cx="1126" cy="298" r="10" fill="${INK}"/>
<path d="M286 312 C330 330 380 333 440 337 C620 347 830 347 980 335 C1040 331 1090 328 1140 314 C1100 340 1040 352 980 359 C830 375 620 373 440 357 C380 350 320 340 286 312Z" fill="${INK}"/></g>`;
export const art=(o={})=>`${o.float===false?'':bub(float,'fl')}${bub(noseB,'nb')}${dog1}${dog2}${dog3}${bub(onHead,'hd')}${tubBody}${rim}${bub(inTub,'in')}${bub(onTub,'on')}`;
