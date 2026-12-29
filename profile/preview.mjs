import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await fs.readFile(path.join(root, 'profile/config.json'), 'utf8'));
let data = null;
try { data = JSON.parse(await fs.readFile(path.join(root, 'profile/data/github.json'), 'utf8')); } catch { /* local preview clearly labels unavailable metrics in its SVGs */ }
const esc = (value) => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const card = (name, alt) => `<img data-card="${name}" src="/profile/cards/${name}-light.svg" alt="${esc(alt)}">`;
const projects = config.projects.map((project) => {
  const meta = data?.projects?.find((item) => item.url === project.url);
  const description = meta?.repositoryDescription || project.description || 'No repository description provided by GitHub.';
  const language = meta?.detectedLanguage || project.language || 'Language unavailable';
  const stars = Number.isFinite(meta?.stars) ? `★ ${meta.stars.toLocaleString('en-US')}` : 'Stars unavailable';
  return `<li><strong><a href="${esc(project.url)}" target="_blank" rel="noreferrer">${esc(project.name)}</a></strong> — ${esc(description)}<br><small>${esc(language)} · ${stars}</small></li>`;
}).join('');
const profileLink = config.links.github ? `<a href="${esc(config.links.github)}" target="_blank" rel="noreferrer">GitHub · @${esc(config.username)}</a>` : '';
const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(config.name)} · Fathom README preview</title><style>
*{box-sizing:border-box}body{margin:0;background:#e5e9e5;color:#17242a;font:15px/1.65 system-ui,-apple-system,Segoe UI,sans-serif}header{position:sticky;top:0;z-index:2;background:#fff;padding:12px 20px;display:flex;gap:10px;align-items:center;box-shadow:0 1px 5px #0002}header strong{margin-right:auto}button{padding:7px 13px;border:1px solid #b8c4c1;border-radius:8px;background:#fff;color:#15242b;cursor:pointer}button:focus,button:hover{border-color:#84a51f}main{max-width:1012px;margin:24px auto;background:#fff;padding:32px 40px;box-shadow:0 2px 14px #0002}.center{text-align:center}.wide{width:100%;height:auto;display:block;margin:12px 0;border-radius:8px}.intro{margin:16px auto 24px}.intro strong{font-size:1.1em}.stack{font-size:12px;color:#52646a}h3{margin:28px 0 10px;font-size:1.2em}ul{padding-left:22px}li{margin:0 0 14px}small{color:#62767d}details{margin:8px 0 28px}a{color:#386f7c}body[data-theme=dark]{background:#101b21;color:#e7f1ee}body[data-theme=dark] header,body[data-theme=dark] main{background:#071721;color:#e7f1ee}body[data-theme=dark] button{background:#10232c;color:#e7f1ee;border-color:#35515b}body[data-theme=dark] a{color:#b7e2dc}body[data-theme=dark] small,body[data-theme=dark] .stack{color:#9bb1b5}@media(max-width:700px){main{margin:0;padding:18px 14px}header span{display:none}}
</style></head><body><header><strong>GitHub README preview · approximately 1012px wide</strong><button onclick="setTheme('light')">Light</button><button onclick="setTheme('dark')">Dark</button><span id="theme-name">Light theme</span></header><main>
<div class="center">${card('fathom-hero', `Cinematic underwater profile illustration for ${config.name}, with contribution reef and repository fish.`)}</div>
<div class="intro center"><strong>${esc(config.name)}</strong> · ${esc(config.role)}<br>${esc(config.location)}${profileLink ? ` · ${profileLink}` : ''}</div>
<p><strong>On the surface.</strong> ${esc(config.about[0] || '')}</p><p><strong>Currently diving into:</strong> ${esc(config.about[1] || '')}</p>
<p class="stack">In the kit: ${config.stack.map(esc).join(' · ')}</p>
<h3>Dive log</h3>${card('fathom-dive', 'Contribution dive log, GitHub metrics, language distribution and featured repository sonar.')}
<details><summary>Reading the dive log</summary><ul><li>One metre per contribution across the last 12 months; bubbles mark active days.</li><li>Weekly coral height follows contribution totals, with polyps for active days.</li><li>Logbook data includes active days, longest streak, followers, stars and GitHub account age.</li><li>Language distribution uses byte sizes across public repositories.</li></ul></details>
<h3>Sightings</h3><ul>${projects}</ul>
${card('fathom-end', 'Underwater closing illustration with a dive buoy and message bottle.')}
</main><script>function setTheme(theme){document.body.dataset.theme=theme;document.getElementById('theme-name').textContent=theme==='dark'?'Dark theme':'Light theme';document.querySelectorAll('img[data-card]').forEach(img=>img.src='/profile/cards/'+img.dataset.card+'-'+theme+'.svg')}setTheme('light')</script></body></html>`;

await fs.writeFile(path.join(root, 'profile-preview.html'), html);
const types = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    const relative = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    const file = path.resolve(root, relative || 'profile-preview.html');
    if (!file.startsWith(root)) throw new Error('Invalid path');
    const body = await fs.readFile(file);
    response.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
}).listen(4173, '127.0.0.1', () => console.log('Preview: http://127.0.0.1:4173/profile-preview.html'));
