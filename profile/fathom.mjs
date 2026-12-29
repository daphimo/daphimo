const esc = (value) => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const pct = (value, total) => {
  if (!(total > 0)) return 'Unavailable';
  const ratio = value / total;
  return ratio > 0 && ratio < 0.005 ? '<1%' : `${Math.round(ratio * 100)}%`;
};
const num = (value) => Number.isFinite(value) ? value.toLocaleString('en-US') : 'Unavailable';
const fmtDate = (value) => value ? new Date(`${value.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }) : 'Unavailable';

const palettes = {
  light: { surface: '#83BAC2', water: '#23687B', deep: '#082C40', floor: '#0A2634', ink: '#F3FCF9', muted: '#B4D9D9', grid: '#91C5C7', glow: '#E0FCF1', accent: '#C6FF3D', ray: '#D3FFF1' },
  dark: { surface: '#16516A', water: '#0B344B', deep: '#041724', floor: '#061B27', ink: '#E9F7F5', muted: '#8BAEB7', grid: '#397789', glow: '#BDFEF0', accent: '#C6FF3D', ray: '#83E6E5' },
};

function shell(width, height, p, id) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img"><title>${id === 'hero' ? 'Open water profile illustration' : id === 'dive' ? 'GitHub contribution dive log' : 'Underwater closing illustration'}</title><defs>
  <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.surface}"/><stop offset=".38" stop-color="${p.water}"/><stop offset="1" stop-color="${p.deep}"/></linearGradient>
  <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.ray}" stop-opacity=".34"/><stop offset="1" stop-color="${p.ray}" stop-opacity="0"/></linearGradient>
  <linearGradient id="panel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${p.water}" stop-opacity=".76"/><stop offset="1" stop-color="${p.deep}" stop-opacity=".88"/></linearGradient>
  <radialGradient id="glow"><stop stop-color="${p.glow}" stop-opacity=".9"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/></radialGradient>
  <filter id="soft-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>
  </defs><style>
  text{font-family:'JetBrains Mono',ui-monospace,monospace;fill:${p.ink}} .serif{font-family:Georgia,'Times New Roman',serif}.muted{fill:${p.muted}} .lime{fill:${p.accent}} .card{fill:url(#panel);stroke:${p.grid};stroke-opacity:.42;stroke-width:1.2}
  .reveal{animation:rise .82s cubic-bezier(.2,.72,.2,1) both;animation-delay:var(--delay,0s)}
  .ray-entry{opacity:1;transform-box:fill-box;transform-origin:center top;animation:ray-enter 1.18s cubic-bezier(.2,.72,.2,1) both;animation-delay:var(--delay,0s)}
  .ray-ambient{transform-box:fill-box;transform-origin:center;animation:ray-drift 13s ease-in-out var(--ambient-start,1.5s) infinite alternate}
  .fish-entry{opacity:1;transform-box:fill-box;transform-origin:center;animation:fish-enter 1s cubic-bezier(.2,.72,.2,1) both;animation-delay:var(--delay,0s)}
  .fish-drift{transform-box:fill-box;transform-origin:center;animation:fish-drift 5.6s ease-in-out var(--ambient-start,1.5s) infinite alternate}
  .polyp{transform-box:fill-box;transform-origin:center;animation:grow .62s cubic-bezier(.2,.72,.2,1) both;animation-delay:calc(var(--i)*6ms)}
  .coral{opacity:1;animation:coral-enter .78s cubic-bezier(.2,.72,.2,1) both;animation-delay:calc(var(--week)*12ms + .28s)}
  .bubble{opacity:.56;animation:bubble-enter .8s ease-out var(--delay,0s) both,bubble-float 5.6s ease-in-out var(--float-delay,1.3s) infinite alternate}
  .line-reveal{stroke-dasharray:1;stroke-dashoffset:0;animation:trace 1.8s ease-out .12s both}
  .gauge-line{stroke-dashoffset:0;animation:gauge-draw 1s ease-out .1s both}
  .sonar-sweep{transform-box:view-box;transform-origin:1042px 625px;animation:sonar-turn 12s linear 1.4s infinite}
  .wave{transform-box:fill-box;transform-origin:center;animation:water-wave var(--wave-duration,5s) ease-in-out var(--wave-delay,1s) infinite alternate}
  .wave-water{transform-box:fill-box;transform-origin:center;animation:water-wave 5.4s ease-in-out 1.1s infinite alternate}
  .buoy-bob{transform-box:fill-box;transform-origin:center top;animation:buoy-bob 3.8s ease-in-out 1.25s infinite alternate}
  .bottle-drift{transform-box:fill-box;transform-origin:center;animation:bottle-drift 5.2s ease-in-out 1.3s infinite alternate}
  @keyframes rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
  @keyframes ray-enter{from{opacity:0;transform:scaleY(.18)}to{opacity:var(--ray-opacity,1);transform:scaleY(1)}}
  @keyframes ray-drift{from{transform:translateX(-7px) scaleX(.98)}to{transform:translateX(7px) scaleX(1.025)}}
  @keyframes fish-enter{from{opacity:0;transform:translateX(var(--start,-28px)) translateY(4px)}to{opacity:1;transform:translateX(0) translateY(0)}}
  @keyframes fish-drift{from{transform:translateY(-3px)}to{transform:translateY(4px)}}
  @keyframes grow{from{opacity:0;transform:scale(.2)}to{opacity:1;transform:scale(1)}}
  @keyframes coral-enter{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
  @keyframes bubble-enter{from{opacity:0}to{opacity:.56}}
  @keyframes bubble-float{from{transform:translate(0,5px)}to{transform:translate(3px,-6px)}}
  @keyframes trace{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
  @keyframes gauge-draw{from{stroke-dashoffset:var(--dash)}to{stroke-dashoffset:0}}
  @keyframes sonar-turn{to{transform:rotate(360deg)}}
  @keyframes water-wave{from{transform:translate(-10px,2px)}to{transform:translate(10px,-2px)}}
  @keyframes buoy-bob{from{transform:translateY(-2px) rotate(-1deg)}to{transform:translateY(2px) rotate(1deg)}}
  @keyframes bottle-drift{from{transform:translate(-2px,1px) rotate(-1deg)}to{transform:translate(2px,-2px) rotate(1deg)}}
  @media(prefers-reduced-motion:reduce){.reveal,.ray-entry,.ray-ambient,.fish-entry,.fish-drift,.polyp,.coral,.bubble,.line-reveal,.gauge-line,.sonar-sweep,.wave,.wave-water,.buoy-bob,.bottle-drift{animation:none!important;opacity:1!important;transform:none!important;stroke-dashoffset:0!important}}
  </style>`;
}

function label(x, y, text, size = 14, cls = '', anchor = 'start', weight = 400, family = '') {
  const classes = [cls, family].filter(Boolean).join(' ');
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" class="${classes}">${esc(text)}</text>`;
}
const rect = (x, y, width, height, fill, rx = 0, opacity = 1) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}" opacity="${opacity}"/>`;
const path = (d, stroke, width = 1, opacity = 1, fill = 'none', cls = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round" class="${cls}"/>`;
const circle = (x, y, r, fill, opacity = 1, cls = '', style = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${opacity}" class="${cls}" style="${style}"/>`;

function aggregate(data) {
  const days = Array.isArray(data?.calendar) ? data.calendar : [];
  const contributionCount = days.length ? days.reduce((sum, day) => sum + (Number(day.contributionCount) || 0), 0) : data?.contributions;
  const activeDays = days.length ? days.filter((day) => day.contributionCount > 0).length : data?.activeDays;
  const longest = data?.longestStreak?.count != null ? data.longestStreak : null;
  const accountAge = (() => {
    if (!data?.createdAt || Number.isNaN(Date.parse(data.createdAt))) return 'Unavailable';
    const start = new Date(data.createdAt), now = new Date();
    let years = now.getUTCFullYear() - start.getUTCFullYear();
    let months = now.getUTCMonth() - start.getUTCMonth();
    if (now.getUTCDate() < start.getUTCDate()) months -= 1;
    if (months < 0) { years -= 1; months += 12; }
    return years > 0 ? `${years} yr ${months} mo` : `${months} mo`;
  })();
  const languageList = Array.isArray(data?.languages) ? data.languages.filter((item) => Number(item.bytes) > 0) : [];
  const languageTotal = languageList.reduce((sum, item) => sum + item.bytes, 0);
  const projects = Array.isArray(data?.projects) ? data.projects : [];
  return { days, contributionCount, activeDays, longest, accountAge, languageList, languageTotal, projects };
}

function addRay(x, width, height, p, opacity, delay) {
  return `<g class="ray-entry" style="--delay:${delay}s;--ambient-start:${delay + 1.2}s;--ray-opacity:${opacity}"><path class="ray-ambient" d="M${x} 0h${width}L${x + width * 2.4} ${height}H${x - width * 1.4}Z" fill="url(#ray)"/></g>`;
}

function fish(x, y, scale, fill, delay, direction = 1) {
  const flip = direction < 0 ? 'translate(118 0) scale(-1 1)' : '';
  return `<g class="fish-entry" style="--delay:${delay}s"><g class="fish-drift" style="--ambient-start:${delay + 1.25}s"><g transform="translate(${x} ${y}) scale(${scale}) ${flip}"><path d="M8 28C28 3 72 3 94 28C72 53 28 53 8 28Z" fill="${fill}" opacity=".82"/><path d="M10 28L-13 9V47Z" fill="${fill}" opacity=".8"/><path d="M48 12L59 0L68 16Z" fill="${fill}" opacity=".62"/><circle cx="76" cy="23" r="3.2" fill="#F6FBF2"/><circle cx="77" cy="23" r="1.5" fill="#092330"/><path d="M36 40Q50 30 64 42" fill="none" stroke="${fill}" stroke-width="3" opacity=".8"/></g></g></g>`;
}

function reef(days, p, baseY, width) {
  if (!days.length) return label(width / 2, baseY - 8, 'CONTRIBUTION REEF UNAVAILABLE', 11, 'muted', 'middle');
  let out = '';
  const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, index) => days.slice(index * 7, index * 7 + 7));
  const counts = weeks.map((week) => week.reduce((sum, day) => sum + (Number(day.contributionCount) || 0), 0));
  const max = Math.max(1, ...counts);
  let step = 0;
  weeks.forEach((week, index) => {
    const total = counts[index];
    if (total === 0) return;
    const x = 12 + index * (width - 24) / Math.max(1, weeks.length - 1);
    const height = 14 + Math.sqrt(total / max) * 58;
    const top = baseY - height;
    const color = index % 3 === 0 ? p.accent : index % 3 === 1 ? p.glow : '#58BFC2';
    const coralPath = `M${x} ${baseY}C${x - 4} ${baseY - height * .36} ${x + 5} ${top + height * .35} ${x} ${top}M${x} ${top + height * .5}Q${x - 12} ${top + height * .42} ${x - 14} ${top + height * .3}M${x} ${top + height * .68}Q${x + 12} ${top + height * .58} ${x + 15} ${top + height * .45}`;
    out += `<path d="${coralPath}" fill="none" stroke="${color}" stroke-width="2.4" opacity=".72" stroke-linecap="round" stroke-linejoin="round" class="coral" style="--week:${index}"/>`;
    const active = week.filter((day) => day.contributionCount > 0).length;
    for (let polyp = 0; polyp < active; polyp++) {
      const px = x + ((polyp % 3) - 1) * 5;
      const py = top + (polyp % 2) * 6;
      out += circle(px, py, 2.3, color, .9, 'polyp', `--i:${step++}`);
    }
  });
  return out;
}

function depthZone(depth) {
  if (depth <= 200) return 'SUNLIT ZONE';
  if (depth <= 1000) return 'TWILIGHT ZONE';
  if (depth <= 4000) return 'MIDNIGHT ZONE';
  if (depth <= 6000) return 'ABYSSAL ZONE';
  return 'HADAL ZONE';
}

function hero(config, data, p) {
  const stats = aggregate(data), contributionTotal = Number.isFinite(stats.contributionCount) ? stats.contributionCount : null;
  const maxDepth = contributionTotal == null ? 200 : Math.max(200, Math.ceil(contributionTotal / 200) * 200);
  const gaugeY = 155, gaugeHeight = 305, currentY = contributionTotal == null ? null : gaugeY + (contributionTotal / maxDepth) * gaugeHeight;
  let out = shell(1280, 620, p, 'hero');
  out += `<rect width="1280" height="620" fill="url(#water)"/>`;
  out += addRay(40, 74, 520, p, .7, .05) + addRay(230, 110, 450, p, .55, .18) + addRay(480, 90, 460, p, .36, .28) + addRay(800, 120, 450, p, .48, .12) + addRay(1050, 74, 500, p, .38, .22);
  out += `<path d="M0 455Q160 420 320 455T640 448T960 452T1280 445V620H0Z" fill="${p.floor}" opacity=".66"/>`;
  out += `<path d="M0 472Q160 440 320 472T640 465T960 468T1280 460" fill="none" stroke="${p.grid}" stroke-opacity=".38" stroke-width="2"/>`;
  out += label(56, 52, `${config.username.toUpperCase()}  /  FIELD NOTES`, 11, 'muted', 'start', 600);
  out += label(56, 76, `${config.location.toUpperCase()}  ·  OPEN WATER`, 10, 'muted');
  const projectPlacements = [[100, 162, .72, 1.05, 1], [344, 125, .5, 1.18, -1], [892, 142, .64, 1.28, 1], [1037, 284, .46, 1.38, -1]];
  config.projects.forEach((project, index) => {
    const [x, y, scale, delay, dir] = projectPlacements[index] || [60 + index * 120, 135, .48, .1, 1];
    const meta = stats.projects.find((item) => item.url === project.url);
    const fill = [p.glow, '#72CAD3', p.accent, '#8FBFBC'][index % 4];
    out += fish(x, y, scale, fill, delay, dir);
    const language = meta?.detectedLanguage || project.language;
    out += `<g class="reveal" style="--delay:${delay + .18}s">${label(x + 42, y + 55 * scale, project.name.toUpperCase(), 8, 'muted', 'middle', 600)}${label(x + 42, y + 68 * scale, language || 'LANGUAGE UNAVAILABLE', 7, 'muted', 'middle')}</g>`;
  });
  out += `<g class="reveal" style="--delay:2.35s">${label(640, 230, 'AN OPEN-WATER PRACTICE', 11, 'muted', 'middle', 600)}${label(640, 300, config.name, 66, '', 'middle', 400, 'serif')}${label(640, 342, config.role.toUpperCase(), 13, 'muted', 'middle', 500)}</g>`;
  out += `<g class="reveal" style="--delay:1.02s"><path d="M470 365H810" stroke="${p.accent}" stroke-opacity=".72" stroke-width="1.5"/>${label(640, 390, contributionTotal == null ? 'CONTRIBUTION DEPTH  ·  UNAVAILABLE' : `${num(contributionTotal)} CONTRIBUTIONS  ·  ${num(contributionTotal)} M BELOW THE SURFACE`, 10, 'lime', 'middle', 600)}${label(640, 414, 'A REEF GROWN ONE WEEK AT A TIME', 9, 'muted', 'middle')}</g>`;

  const gx = 1190;
  let gauge = label(gx, 124, 'DEPTH', 9, 'muted', 'middle', 600);
  gauge += path(`M${gx} ${gaugeY}V${gaugeY + gaugeHeight}`, p.grid, 1.2, .7);
  [0, .25, .5, .75, 1].forEach((portion) => {
    const y = gaugeY + gaugeHeight * portion;
    gauge += path(`M${gx - 7} ${y}H${gx + 7}`, p.grid, 1, .72);
    gauge += label(gx - 13, y + 3, `${Math.round(maxDepth * portion)} M`, 7, 'muted', 'end');
  });
  if (currentY != null) {
    const gaugeLength = Math.max(0, currentY - gaugeY);
    gauge += `<path d="M${gx} ${gaugeY}V${currentY}" fill="none" stroke="${p.accent}" stroke-width="3" stroke-dasharray="${gaugeLength}" stroke-dashoffset="0" stroke-linecap="round" class="gauge-line" style="--dash:${gaugeLength}px"/>`;
    gauge += circle(gx, currentY, 5, p.accent, 1, 'polyp', '--i:50');
    gauge += label(gx - 16, currentY - 10, `${num(contributionTotal)} M`, 9, 'lime', 'end', 600);
    gauge += label(gx, 486, depthZone(contributionTotal), 8, 'muted', 'middle', 600);
  } else gauge += label(gx, 486, 'UNAVAILABLE', 8, 'muted', 'middle', 600);
  out += `<g class="reveal" style="--delay:1.16s">${gauge}</g>`;

  for (let i = 0; i < 18; i++) {
    const x = 42 + ((i * 173) % 1170), y = 108 + ((i * 83) % 330), delay = (.22 + (i % 9) * .05).toFixed(2);
    out += circle(x, y, i % 4 === 0 ? 2.2 : 1.2, p.glow, .45, 'bubble', `--delay:${delay}s;--float-delay:${Number(delay) + 1.1}s`);
  }
  out += path('M0 575Q80 555 160 574T320 574T480 570T640 574T800 571T960 574T1120 568T1280 574V620H0Z', p.floor, 1, .9, p.floor);
  out += reef(stats.days, p, 579, 1280);
  out += label(56, 602, 'THE LAST 52 WEEKS, IN LIVING COLOR', 8, 'muted');
  out += '</svg>';
  return out;
}

function metricCard(x, y, width, height, title, p, delay = 0) {
  return `<g class="reveal" style="--delay:${delay}s"><rect x="${x}" y="${y}" width="${width}" height="${height}" rx="16" class="card"/>${label(x + 22, y + 32, title.toUpperCase(), 10, 'lime', 'start', 600)}<path d="M${x + 22} ${y + 46}H${x + width - 22}" stroke="${p.grid}" stroke-opacity=".36"/></g>`;
}

function diveLog(config, data, p) {
  const stats = aggregate(data), days = stats.days;
  const contributionTotal = Number.isFinite(stats.contributionCount) ? stats.contributionCount : null;
  const maxDepth = contributionTotal == null ? 200 : Math.max(200, Math.ceil(contributionTotal / 200) * 200);
  const x0 = 96, y0 = 124, chartWidth = 1090, chartHeight = 250;
  const validDays = days.length > 0;
  const first = validDays ? days[0].date : null, last = validDays ? days.at(-1).date : null;
  let cumulative = 0, pathData = `M${x0} ${y0}`;
  const points = [];
  days.forEach((day, index) => {
    cumulative += Number(day.contributionCount) || 0;
    const x = x0 + (days.length <= 1 ? 0 : index / (days.length - 1) * chartWidth);
    const y = y0 + cumulative / maxDepth * chartHeight;
    pathData += `L${x.toFixed(2)} ${y.toFixed(2)}`;
    if (day.contributionCount > 0) points.push({ x, y, count: day.contributionCount });
  });
  let out = shell(1280, 850, p, 'dive');
  out += `<rect width="1280" height="850" fill="url(#water)"/>`;
  out += label(48, 54, 'DIVE LOG', 27, '', 'start', 400, 'serif');
  out += label(49, 77, `${first ? fmtDate(first).toUpperCase() : 'LAST 12 MONTHS'}  —  ${last ? fmtDate(last).toUpperCase() : 'CONTRIBUTION HISTORY'}`, 9, 'muted', 'start', 500);
  out += label(1230, 51, '1 CONTRIBUTION  =  1 METRE', 9, 'muted', 'end', 600);

  const yFor = (depth) => y0 + depth / maxDepth * chartHeight;
  const bands = [[0, Math.min(200, maxDepth), 'SUNLIT'], [200, Math.min(1000, maxDepth), 'TWILIGHT'], [1000, Math.min(4000, maxDepth), 'MIDNIGHT'], [4000, Math.min(6000, maxDepth), 'ABYSSAL'], [6000, maxDepth, 'HADAL']];
  bands.forEach(([start, end, title], index) => {
    if (end <= start) return;
    const y = yFor(start), height = Math.max(0, yFor(end) - y);
    out += rect(x0, y, chartWidth, height, index % 2 ? p.deep : p.water, 0, .22);
    out += label(x0 - 12, y + 14, title, 7, 'muted', 'end', 600);
  });
  [0, maxDepth / 2, maxDepth].forEach((depth) => {
    const y = yFor(depth);
    out += path(`M${x0} ${y}H${x0 + chartWidth}`, p.grid, 1, .27);
    out += label(x0 + chartWidth + 10, y + 3, `${Math.round(depth)} M`, 8, 'muted');
  });
  if (validDays) {
    out += `<path d="${pathData}" pathLength="1" fill="none" stroke="${p.glow}" stroke-width="2.7" opacity=".98" stroke-linecap="round" stroke-linejoin="round" class="line-reveal"/>`;
    points.forEach((point, index) => {
      const radius = 2.2 + Math.min(4, Math.sqrt(point.count));
      out += circle(point.x, point.y, radius, index % 4 === 0 ? p.accent : p.glow, .72, 'bubble', `--delay:${Math.min(1.3, index * .008).toFixed(3)}s`);
    });
    const finalY = yFor(contributionTotal ?? cumulative);
    out += `<g class="fish-entry" style="--delay:1.55s"><g class="fish-drift" style="--ambient-start:2.8s"><g transform="translate(${x0 + chartWidth - 32} ${finalY - 17}) scale(.38)"><path d="M8 28C28 3 72 3 94 28C72 53 28 53 8 28Z" fill="${p.accent}"/><path d="M10 28L-13 9V47Z" fill="${p.accent}"/><circle cx="76" cy="23" r="3" fill="${p.deep}"/></g></g></g>`;
    const months = new Set();
    days.forEach((day, index) => {
      const date = new Date(`${day.date}T00:00:00Z`);
      const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
      if (months.has(key)) return;
      months.add(key);
      const x = x0 + (days.length <= 1 ? 0 : index / (days.length - 1) * chartWidth);
      out += label(x, y0 + chartHeight + 23, date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase(), 8, 'muted', 'middle');
    });
    out += label(x0 + chartWidth - 5, finalY - 24, `${num(contributionTotal ?? cumulative)} M`, 10, 'lime', 'end', 600);
  } else {
    out += label(x0 + chartWidth / 2, y0 + chartHeight / 2, 'CONTRIBUTION DATA UNAVAILABLE', 12, 'muted', 'middle', 600);
  }

  const topY = 430, panelH = 365;
  out += metricCard(42, topY, 380, panelH, 'Logbook', p, .38);
  out += metricCard(444, topY, 380, panelH, 'Species spotted · language by bytes', p, .5);
  out += metricCard(846, topY, 392, panelH, 'On sonar · featured repositories', p, .62);

  const longest = stats.longest;
  const logMetrics = [
    ['MAX DEPTH', contributionTotal == null ? null : `${num(contributionTotal)} m`],
    ['ACTIVE DAYS', stats.activeDays],
    ['LONGEST STREAK', longest ? `${longest.count} days` : null],
    ['STREAK DATES', longest ? `${fmtDate(longest.start)} – ${fmtDate(longest.end)}` : null],
    ['FOLLOWERS', data?.followers],
    ['PUBLIC STARS', data?.stars],
    ['GITHUB AGE', stats.accountAge],
  ];
  logMetrics.forEach(([name, value], index) => {
    const col = index % 2, row = Math.floor(index / 2), x = 64 + col * 174, y = 512 + row * 66;
    out += `<g class="reveal" style="--delay:${(.58 + index * .1).toFixed(2)}s">${label(x, y, String(name), 7, 'muted', 'start', 600)}${label(x, y + 26, value == null ? 'Unavailable' : String(value), value == null ? 10 : 17, value == null ? 'muted' : '', 'start', 500, value == null ? '' : 'serif')}</g>`;
  });

  if (stats.languageList.length && stats.languageTotal > 0) {
    const sorted = [...stats.languageList].sort((a, b) => b.bytes - a.bytes);
    const top = sorted.slice(0, 5), rest = sorted.slice(5);
    const rows = [...top];
    if (rest.length) rows.push({ name: 'Other', bytes: rest.reduce((sum, item) => sum + item.bytes, 0) });
    rows.forEach((language, index) => {
      const y = 508 + index * 43, value = language.bytes / stats.languageTotal;
      out += `<g class="reveal" style="--delay:${(.55 + index * .12).toFixed(2)}s">${label(466, y, language.name, 9, '', 'start', 500)}${label(802, y, pct(language.bytes, stats.languageTotal), 9, 'muted', 'end', 500)}${rect(466, y + 9, 336, 7, p.deep, 4, .82)}${rect(466, y + 9, 336 * value, 7, index === 0 ? p.accent : p.glow, 4, .82)}</g>`;
    });
    out += label(466, 772, 'SHARE OF LANGUAGE BYTES IN PUBLIC REPOSITORIES', 7, 'muted');
  } else out += label(634, 600, 'LANGUAGE DATA UNAVAILABLE', 10, 'muted', 'middle', 600);

  const projects = config.projects;
  const cx = 1042, cy = 625;
  out += `<g class="reveal" style="--delay:.68s">`;
  [37, 70, 103].forEach((radius) => out += `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${p.grid}" stroke-opacity=".35"/>`);
  out += path(`M${cx - 112} ${cy}H${cx + 112}M${cx} ${cy - 112}V${cy + 112}`, p.grid, 1, .25);
  out += `<g class="sonar-sweep"><path d="M${cx} ${cy}L${cx} ${cy - 103}A103 103 0 0 1 ${cx + 89} ${cy - 51}Z" fill="${p.glow}" opacity=".16"/><path d="M${cx} ${cy}L${cx + 89} ${cy - 51}" stroke="${p.glow}" stroke-opacity=".62" stroke-width="1.2"/></g>`;
  const projectStars = projects.map((project) => {
    const item = stats.projects.find((entry) => entry.url === project.url);
    return Number.isFinite(item?.stars) ? item.stars : null;
  });
  const knownStars = projectStars.filter((stars) => stars != null);
  const maxStars = Math.max(0, ...knownStars);
  projects.forEach((project, index) => {
    const stars = projectStars[index];
    const angle = -Math.PI / 2 + index * (Math.PI * 2 / Math.max(1, projects.length));
    const radius = maxStars > 0 && stars != null ? 92 - (stars / maxStars) * 54 : 92;
    const x = cx + Math.cos(angle) * radius, y = cy + Math.sin(angle) * radius;
    out += circle(x, y, 4.5, p.accent, 1, 'polyp', `--i:${index * 8}`);
    out += label(x, y + (Math.sin(angle) < -.5 ? -12 : 18), `${index + 1}`, 8, 'lime', 'middle', 600);
  });
  out += circle(cx, cy, 3.2, p.glow, .92);
  out += '</g>';
  const sonarNote = knownStars.length === 0
    ? 'PUBLIC STAR DATA UNAVAILABLE'
    : knownStars.length < projects.length
      ? 'STAR DATA PARTIAL · AVAILABLE COUNTS SCALED'
      : maxStars > 0
        ? 'RANGE IS SCALED BY PUBLIC STARS'
        : 'ALL FOUR REPOSITORIES REPORT 0 STARS';
  out += label(cx, 758, sonarNote, 7, 'muted', 'middle');
  out += label(42, 826, 'THE DESCENT IS CUMULATIVE. BUBBLES MARK ACTIVE DAYS. CORAL GROWS FROM WEEKLY CONTRIBUTIONS.', 8, 'muted');
  out += '</svg>';
  return out;
}

function closing(config, data, p) {
  const stats = aggregate(data);
  let out = shell(1280, 330, p, 'end');
  out += `<rect width="1280" height="330" fill="url(#water)"/>`;
  out += addRay(240, 95, 310, p, .16, .1) + addRay(830, 115, 330, p, .14, .2);
  out += `<circle cx="1098" cy="47" r="17" fill="${p.glow}" opacity=".8"/><circle cx="1107" cy="42" r="17" fill="${p.water}" opacity=".86"/>`;
  out += `<path class="wave-water" d="M-40 100Q40 86 120 100T280 100T440 100T600 100T760 100T920 100T1080 100T1240 100T1400 100V330H-40Z" fill="${p.deep}" opacity=".62"/>`;
  out += `<path class="wave" style="--wave-duration:4.7s;--wave-delay:.9s" d="M-30 98Q55 82 140 98T310 98T480 98T650 98T820 98T990 98T1160 98T1330 98" fill="none" stroke="${p.glow}" stroke-width="2" stroke-opacity=".76"/>`;
  out += `<path class="wave" style="--wave-duration:6.2s;--wave-delay:1.2s" d="M-20 106Q70 95 160 106T340 106T520 106T700 106T880 106T1060 106T1240 106T1420 106" fill="none" stroke="${p.grid}" stroke-width="1" stroke-opacity=".48"/>`;
  out += `<g class="reveal" style="--delay:.24s"><g class="buoy-bob"><path d="M176 49V284" stroke="${p.muted}" stroke-width="2"/><path d="M174 39L174 83L222 83L222 39Z" fill="${p.accent}"/><path d="M174 39L222 61L174 83Z" fill="${p.deep}"/><ellipse cx="176" cy="103" rx="23" ry="16" fill="${p.accent}"/><path d="M153 103H199" stroke="${p.deep}" stroke-width="5"/><path d="M176 119V284" stroke="${p.muted}" stroke-width="1.5" opacity=".75"/></g></g>`;
  out += `<g class="reveal" style="--delay:.48s"><g class="bottle-drift"><g transform="translate(318 157) rotate(-13)"><rect x="0" y="0" width="102" height="41" rx="20" fill="${p.glow}" opacity=".82"/><rect x="8" y="6" width="86" height="29" rx="14" fill="${p.water}"/><path d="M19 18H81" stroke="${p.accent}" stroke-width="2"/><path d="M25 24H68" stroke="${p.ink}" stroke-opacity=".72" stroke-width="1"/><circle cx="86" cy="20" r="2" fill="${p.accent}"/></g></g></g>`;
  for (let i = 0; i < 11; i++) out += circle(215 + i * 13, 277 - i * 10, 2 + (i % 3) * .5, p.glow, .46, 'bubble', `--delay:${(i * .06).toFixed(2)}s;--float-delay:${(1.2 + i * .07).toFixed(2)}s`);
  out += `<g class="reveal" style="--delay:.72s">${label(688, 165, 'Thanks for stopping by.', 36, '', 'middle', 400, 'serif')}${label(688, 205, 'Keep exploring. Keep building useful things.', 12, 'muted', 'middle', 500)}<path d="M518 232H858" stroke="${p.accent}" stroke-opacity=".7"/>${label(688, 258, `${config.name.toUpperCase()}  ·  ${config.role.toUpperCase()}`, 8, 'muted', 'middle', 600)}${label(688, 282, `GITHUB AGE  ${stats.accountAge.toUpperCase()}`, 8, 'muted', 'middle')}</g>`;
  out += '</svg>';
  return out;
}

export function buildFathomCards(config, data, themeMap = palettes) {
  const cards = {};
  for (const theme of ['light', 'dark']) {
    cards[`fathom-hero-${theme}.svg`] = hero(config, data, themeMap[theme]);
    cards[`fathom-dive-${theme}.svg`] = diveLog(config, data, themeMap[theme]);
    cards[`fathom-end-${theme}.svg`] = closing(config, data, themeMap[theme]);
  }
  return cards;
}

export { aggregate as aggregateFathomData };
