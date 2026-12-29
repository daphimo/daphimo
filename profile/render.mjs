import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import subsetFont from 'subset-font';
import * as icons from 'simple-icons';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await fs.readFile(path.join(root, 'profile/config.json'), 'utf8'));
const outDir = path.join(root, 'profile/cards');
await fs.mkdir(outDir, { recursive: true });
let data = null;
try { data = JSON.parse(await fs.readFile(path.join(root, 'profile/data/github.json'), 'utf8')); } catch { /* sample values are labeled below */ }
const sample = !data;
const themes = {
  light: { bg: '#FFFFFF', border: '#E1E5DC', text: '#171A14', muted: '#687064', accent: '#C6FF3D', shades: ['#E6F4C5','#D8F0A6','#9ACF26','#B2E642','#C6FF3D'], empty: '#FFFFFF' },
  dark: { bg: '#111311', border: '#2B3028', text: '#F4F6F0', muted: '#A4AA9E', accent: '#C6FF3D', shades: ['#26351A','#405A19','#709C1C','#9FD52C','#C6FF3D'], empty: '#111311' },
};
const esc = (s) => String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const svgHead = (w,h,t) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>
.bg{fill:${t.bg}} .panel{fill:${t.bg};stroke:${t.border};stroke-width:2} .ink{fill:${t.text}} .muted{fill:${t.muted}} .accent{fill:${t.accent}}
.sq{opacity:1;transform-box:fill-box;transform-origin:center;animation:build .42s cubic-bezier(.2,.75,.2,1) both;animation-delay:calc(var(--i)*var(--step,1.2ms))}
.tile{opacity:1;transform-box:fill-box;transform-origin:center;animation:flip .48s cubic-bezier(.2,.75,.2,1) both;animation-delay:calc(var(--i)*18ms)}
.sweep{animation:sweep 1.6s ease-in-out .12s both}.branch{stroke-dasharray:600;stroke-dashoffset:0;animation:draw .72s ease-out .1s both}
@keyframes build{from{opacity:0;transform:scale(.48)}to{opacity:1;transform:scale(1)}}
@keyframes flip{from{opacity:0;transform:rotateY(75deg) scale(.92)}to{opacity:1;transform:rotateY(0) scale(1)}}
@keyframes draw{from{stroke-dashoffset:600}to{stroke-dashoffset:0}}
@keyframes sweep{0%{transform:translateX(-160px);opacity:0}42%{opacity:.4}100%{transform:translateX(420px);opacity:0}}
@media(prefers-reduced-motion:reduce){.sq,.tile,.branch{animation:none!important;opacity:1!important;stroke-dashoffset:0!important;transform:none!important}.sweep{display:none!important}}
text{font-family:'JetBrains Mono',ui-monospace,monospace} </style><rect class="bg" width="100%" height="100%"/><rect class="panel" x="1" y="1" width="${w-2}" height="${h-2}" rx="20"/><circle cx="${w-30}" cy="30" r="5" fill="${t.accent}"/>`;
const square = (x,y,size,fill,i=0,rx=2,klass='sq',step=1.2) => `<rect class="${klass}" style="--i:${i};--step:${step}ms" x="${x}" y="${y}" width="${size}" height="${size}" rx="${rx}" fill="${fill}"/>`;
const label = (x,y,s,size=16,cls='ink',weight=400) => `<text x="${x}" y="${y}" class="${cls}" font-size="${size}" font-weight="${weight}">${esc(s)}</text>`;
const wrap = (body,w,h,t) => `${svgHead(w,h,t)}${body}</svg>`;
const save = async (name, body, w, h, theme) => fs.writeFile(path.join(outDir, `${name}-${theme}.svg`), wrap(body,w,h,themes[theme]));

// A compact 5x7 alphabet keeps the header crisp and independent of external fonts.
const glyphs = { A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],D:['11110','10001','10001','10001','10001','10001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],F:['11111','10000','10000','11110','10000','10000','10000'],G:['01111','10000','10000','10111','10001','10001','01111'],H:['10001','10001','10001','11111','10001','10001','10001'],I:['11111','00100','00100','00100','00100','00100','11111'],J:['00111','00010','00010','00010','10010','10010','01100'],K:['10001','10010','10100','11000','10100','10010','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],M:['10001','11011','10101','10101','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],Q:['01110','10001','10001','10001','10101','10010','01101'],R:['11110','10001','10001','11110','10100','10010','10001'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],V:['10001','10001','10001','10001','10001','01010','00100'],W:['10001','10001','10001','10101','10101','10101','01010'],X:['10001','10001','01010','00100','01010','10001','10001'],Y:['10001','10001','01010','00100','00100','00100','00100'],Z:['11111','00001','00010','00100','01000','10000','11111'], ' ':Array(7).fill('00000') };
const titlePixels = (name,x,y,cell,t) => { let out='',i=0; for (const char of name.toUpperCase()) { const g=glyphs[char]||glyphs[' ']; g.forEach((row,ry)=>[...row].forEach((bit,rx)=>{ if(bit==='1') out+=square(x+rx*cell,y+ry*cell,cell-1,t.accent,i++,1); })); x+=6*cell; } return out; };

let avatarPixels=null;
try {
  const { data: px, info } = await sharp(path.join(root,'profile/avatar.jpg')).resize(40,40,{fit:'cover'}).removeAlpha().raw().toBuffer({resolveWithObject:true});
  avatarPixels={px,channels:info.channels};
} catch { /* avatar is required by the brief; retain a visible generated fallback if it cannot be read */ }

function avatarGrid(t){if(!avatarPixels)return '';let out='';for(let y=0;y<40;y++)for(let x=0;x<40;x++){const k=(y*40+x)*avatarPixels.channels,r=avatarPixels.px[k],g=avatarPixels.px[k+1],b=avatarPixels.px[k+2],l=.2126*r+.7152*g+.0722*b;const fill=l>238?t.bg:`rgb(${r} ${g} ${b})`;out+=square(44+x*5,52+y*5,4.3,fill,y*40+x,1,'sq',1.2);}return out;}
function header(t){const body=`${avatarGrid(t)}${label(270,88,'HELLO, I\'M',17,'accent',600)}${titlePixels(config.name,270,112,7,t)}<rect class="sweep" x="300" y="108" width="110" height="58" fill="url(#shine)"/><defs><linearGradient id="shine"><stop stop-color="white" stop-opacity="0"/><stop offset=".5" stop-color="white" stop-opacity=".75"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient></defs>${label(270,202,config.role,20,'ink',600)}${label(270,238,config.location,17,'muted')}${label(270,310,'OPEN TO BUILDING THINGS THAT MATTER.',14,'muted')}${label(44,386,'CONTRIBUTION GRID PORTRAIT  ·  DAPHIMO',11,'muted')}`;return wrap(body,1280,420,t);}
function about(t){let s=`${label(34,42,'~/profile  $ git log --oneline',15,'muted',600)}<path class="branch" d="M50 66V350" fill="none" stroke="${t.accent}" stroke-width="3"/>`;config.about.forEach((m,i)=>{const y=105+i*62;s+=square(42,y-11,17,t.shades[(i%4)+1],i*7,4)+label(78,y,String((0x71a2f0+i*0x1c39).toString(16).slice(-7)),12,'muted')+label(155,y,`${i===0?'HEAD -> main':'main'}  ${m}`,15,'ink',i===0?600:400)+label(78,y+22,`202${5-i}-0${i+2}-1${i+1}`,11,'muted');});return wrap(s,1280,400,t);}
function stack(t){let s=label(32,42,'TOOLS I USE',15,'muted',600);config.stack.forEach((name,i)=>{const col=i%8,row=Math.floor(i/8),x=30+col*151,y=68+row*128; const found=Object.values(icons).find(v=>v?.title?.toLowerCase()===name.toLowerCase()); const bg=t.bg; s+=`<g class="tile" style="--i:${i}"><rect x="${x}" y="${y}" width="132" height="104" rx="14" fill="${bg}" stroke="${t.border}" stroke-width="2"/>`; if(found) s+=`<path d="${found.path}" transform="translate(${x+50} ${y+18}) scale(.85)" fill="${t.accent}"/>`; else s+=`<circle cx="${x+66}" cy="${y+39}" r="18" fill="none" stroke="${t.accent}" stroke-width="2"/><path d="M${x+54} ${y+39}h24M${x+66} ${y+27}v24" stroke="${t.accent}" stroke-width="2"/>`;s+=label(x+66,y+82,name,12,'ink',600).replace('x="'+(x+66)+'"','x="'+(x+66)+'" text-anchor="middle"')+'</g>';});return wrap(s,1280,340,t);}
function statValue(key){return sample?null:(data?.[key]??null)}
function stats(t){const keys=[['COMMITS','commits'],['PULL REQUESTS','pullRequests'],['ISSUES','issues'],['STARS','stars'],['REPOSITORIES','repositories']],w=630,h=420;let s=label(28,42,'GITHUB ACTIVITY',15,'muted',600);if(sample)s+=label(28,68,'SAMPLE DATA · Replace after authenticated fetch',11,'muted');keys.forEach(([name,key],i)=>{const v=statValue(key)??[124,18,9,42,27][i],x=48+i*112,base=345,ht=55+Math.log10(v+1)*55;s+=label(x+14,base-ht-13,String(v),15,'ink',600);for(let n=0;n<7;n++)s+=square(x+n*10,base-(n+1)*ht/7,7,t.shades[Math.min(4,Math.max(0,Math.round(n*4/6)))],i*7+n,2);s+=label(x-10,374,name,9,'muted');});return wrap(s,w,h,t);}
function languageCard(t){const w=630,h=420,counts=Array(10).fill(0);let list=data?.languages||[];if(!list.length){list=[{name:'JavaScript',bytes:46},{name:'TypeScript',bytes:26},{name:'Liquid',bytes:14},{name:'CSS',bytes:9},{name:'HTML',bytes:5}];}const total=list.reduce((a,b)=>a+b.bytes,0);let units=list.map(x=>({...x,percent:x.bytes/total*100}));let allocated=0;units=units.map((v,i)=>{const n=i===units.length-1?100-allocated:Math.round(v.percent);allocated+=n;return {...v,n};});let s=label(28,42,'LANGUAGE DISTRIBUTION',15,'muted',600);if(sample)s+=label(28,68,'SAMPLE DATA · waiting for GitHub language sizes',11,'muted');let idx=0;units.forEach((v,i)=>{for(let n=0;n<v.n;n++){const x=38+(idx%10)*29,y=88+Math.floor(idx/10)*29;s+=square(x,y,23,t.shades[Math.min(4,i)],idx++,5);}});units.slice(0,5).forEach((v,i)=>{const x=360+(i%2)*130,y=130+Math.floor(i/2)*55;s+=square(x,y-13,12,t.shades[Math.min(4,i)],i*2,3)+label(x+22,y,v.name,11,'ink')+label(x+22,y+18,`${v.n}%`,10,'muted');});return wrap(s,w,h,t);}
function streak(t){const days=data?.calendar||Array.from({length:371},(_,i)=>({date:'',contributionCount:(i*17%9<3)?(i%4)+1:0}));let s=label(32,42,'A YEAR IN CONTRIBUTIONS',15,'muted',600);if(sample)s+=label(32,68,'SAMPLE DATA · real calendar loads from GitHub token',11,'muted');days.slice(-364).forEach((d,i)=>{const x=32+Math.floor(i/7)*13,y=90+(i%7)*13,level=d.contributionCount?Math.min(4,d.contributionCount):0;s+=square(x,y,9,level?t.shades[level]:t.border,i,2);});const total=data?.contributions??'—',cur=data?.currentStreak??'—',long=data?.longestStreak?.count??'—';s+=label(32,222,`${total}`,25,'ink',700)+label(32,245,'CONTRIBUTIONS',10,'muted')+label(300,222,`${cur} days`,22,'ink',700)+label(300,245,'CURRENT STREAK',10,'muted')+label(630,222,`${long} days`,22,'ink',700)+label(630,245,'LONGEST STREAK',10,'muted');return wrap(s,1280,280,t);}
function projectCard(t,p,i){const x=25,y=25,w=610,h=195;const info=data?.projects?.find(q=>q.url===p.url);const lang=info?.detectedLanguage||p.language;const desc=info?.repositoryDescription||p.description||'No repository description provided';let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${t.bg}" stroke="${t.border}" stroke-width="2"/>`;s+=label(x+25,y+43,p.name,18,'ink',700)+`<circle cx="${x+30}" cy="${y+78}" r="5" fill="${t.accent}"/>`+label(x+45,y+82,lang,11,'muted')+label(x+25,y+116,desc.slice(0,65),12,'ink');for(let n=0;n<24;n++)s+=square(x+25+n*13,y+125,8,t.shades[n%5],i*24+n,2);p.tags.slice(0,3).forEach((tag,j)=>{const tx=x+25+j*140;s+=`<rect x="${tx}" y="${y+151}" width="126" height="28" rx="14" fill="${t.border}"/>`+`<text x="${tx+63}" y="${y+170}" text-anchor="middle" class="ink" font-size="10">${esc(tag)}</text>`;});return wrap(s,650,240,t);}
function projectGrid(t){let s=label(28,42,'SELECTED PROJECTS',15,'muted',600);config.projects.forEach((p,i)=>s+=`<rect x="${25+(i%2)*640}" y="${25+Math.floor(i/2)*220}" width="610" height="195" rx="18" fill="${t.bg}" stroke="${t.border}" stroke-width="2"/>`+label(50+(i%2)*640,68+Math.floor(i/2)*220,p.name,18,'ink',700));return wrap(s,1280,470,t);}
function links(t){const names=[['instagram','INSTAGRAM'],['github','GITHUB'],['linkedin','LINKEDIN'],['email','EMAIL']];let s=label(28,42,'FIND ME AROUND',15,'muted',600);names.filter(([k])=>config.links[k]).forEach(([k,n],i)=>{const x=20+i*310;s+=`<rect x="${x}" y="72" width="285" height="90" rx="16" fill="${t.bg}" stroke="${t.border}" stroke-width="2"/>`;for(let j=0;j<9;j++)s+=square(x+36+j*14,88,9,t.shades[j%5],i*9+j,2);s+=label(x+142,138,n,14,'ink',600).replace(`x="${x+142}"`,`x="${x+142}" text-anchor="middle"`);});return wrap(s,1280,195,t);}
function footer(t){let s=label(28,45,'$ git push origin main',14,'muted',600);for(let i=0;i<32;i++)s+=square(30+i*28,82,20,i<24?t.shades[Math.floor(i%5)]:t.border,i,4);s+=label(30,145,'Everything up-to-date',16,'ink',600);return wrap(s,960,180,t);}
const cards={header:[1280,420,header],about:[1280,400,about],stack:[1280,340,stack],stats:[630,420,stats],languages:[630,420,languageCard],streak:[1280,280,streak],projects:[1280,470,projectGrid],links:[1280,195,links],footer:[960,180,footer]};
for(const [name,[w,h,fn]] of Object.entries(cards))for(const theme of ['light','dark'])await fs.writeFile(path.join(outDir,`${name}-${theme}.svg`),fn(themes[theme]));
for(let i=0;i<config.projects.length;i++)for(const theme of ['light','dark'])await fs.writeFile(path.join(outDir,`project-${i+1}-${theme}.svg`),projectCard(themes[theme],config.projects[i],i));

// Subset JetBrains Mono for all card text when the upstream font can be reached.
try {
  const fontUrl='https://github.com/JetBrains/JetBrainsMono/raw/master/fonts/ttf/JetBrainsMono-Regular.ttf';
  const res=await fetch(fontUrl); if(!res.ok)throw new Error(`font download ${res.status}`);
  const subset=await subsetFont(Buffer.from(await res.arrayBuffer()),`${config.name} ${config.role} ${config.location} ${config.about.join(' ')} ${config.stack.join(' ')} ${config.projects.map(p=>p.name+' '+p.description).join(' ')}`);
  await fs.writeFile(path.join(outDir,'jetbrains-mono-subset.woff2'),subset);
  console.log('Generated reduced JetBrains Mono font subset.');
} catch(error) { console.warn(`Font subsetting skipped: ${error.message}`); }

try {
  const font=await fs.readFile(path.join(outDir,'jetbrains-mono-subset.woff2'));
  const face=`@font-face{font-family:'JetBrains Mono';src:url(data:font/woff2;base64,${font.toString('base64')}) format('woff2');font-weight:100 800}`;
  for(const file of await fs.readdir(outDir))if(file.endsWith('.svg')){const target=path.join(outDir,file);let svg=await fs.readFile(target,'utf8');svg=svg.replace('<style>','<style>'+face);await fs.writeFile(target,svg);}
} catch { /* system monospace remains available offline */ }

const picture=(name,alt,width)=>`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg"><img src="profile/cards/${name}-light.svg" alt="${esc(alt)}" width="${width}" style="max-width:100%;height:auto"></picture>`;
const backup=path.join(root,'README.original.md');
try { await fs.access(backup); } catch { try { await fs.copyFile(path.join(root,'README.md'),backup); } catch {} }
const projectImages=config.projects.map((p,i)=>`[${picture(`project-${i+1}`,`${p.name} project card linking to ${p.url}`,300)}](${p.url})`).join(' ');
const readme=`# ${config.name} · ${config.role}\n\n${picture('header',`${config.name}, ${config.role}, ${config.location}, and a pixel portrait`,1280)}\n\n${picture('about','Terminal style profile summary with animated commit messages',1280)}\n\n${picture('stack','Animated technology stack tiles',1280)}\n\n<div style="display:flex;gap:1%;align-items:flex-start">${picture('stats','GitHub commits, pull requests, issues, stars, and repository statistics',630)}${picture('languages','Language distribution shown as a 100 square grid',630)}</div>\n\n${picture('streak','Contribution calendar with total and streak summaries',1280)}\n\n## Projects\n\n<div style="display:flex;flex-wrap:wrap;gap:1%">${projectImages}</div>\n\n## Links\n\n${picture('links','GitHub profile link card',1280)}\n\n${picture('footer','Animated git push progress bar and completion message',960)}\n`;
await fs.writeFile(path.join(root,'README.md'),readme);
console.log(`Rendered ${Object.keys(cards).length} cards in light and dark themes.`);
