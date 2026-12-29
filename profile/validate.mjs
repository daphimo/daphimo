import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const cardDir = 'profile/cards';
const svgFiles = (await fs.readdir(cardDir)).filter((name) => name.endsWith('.svg')).sort();
const expected = ['fathom-dive-dark.svg','fathom-dive-light.svg','fathom-end-dark.svg','fathom-end-light.svg','fathom-hero-dark.svg','fathom-hero-light.svg'].sort();
if (JSON.stringify(svgFiles) !== JSON.stringify(expected)) throw new Error(`Unexpected generated SVG set: ${svgFiles.join(', ')}`);

for (const name of svgFiles) {
  const file = path.join(cardDir, name);
  const svg = await fs.readFile(file, 'utf8');
  if (!svg.startsWith('<svg ') || !svg.endsWith('</svg>')) throw new Error(`${name} is not a complete SVG document`);
  if (/<a(?:\s|>)/i.test(svg)) throw new Error(`${name} contains a clickable SVG element`);
  if (!svg.includes('@media(prefers-reduced-motion:reduce)')) throw new Error(`${name} does not respect reduced motion`);
  if (!svg.includes('#C6FF3D')) throw new Error(`${name} is missing the portfolio accent`);
  if (/href=["']https?:\/\//i.test(svg) || /url\(["']?https?:\/\//i.test(svg)) throw new Error(`${name} depends on an external resource`);
  const ambientLoops = new Set(['.ray-ambient','.fish-drift','.bubble','.sonar-sweep','.wave','.wave-water','.buoy-bob','.bottle-drift']);
  for (const [, selector, rule] of svg.matchAll(/(\.[a-z-]+)\{([^{}]*)\}/g)) {
    if (rule.includes('infinite') && !ambientLoops.has(selector)) throw new Error(`${name} repeats a non-ambient entrance animation (${selector})`);
  }
  for (const selector of ['.reveal', '.ray-entry', '.fish-entry', '.polyp', '.coral', '.line-reveal', '.gauge-line']) {
    const rule = svg.match(new RegExp(`${selector.replace('.', '\\.')}\\{([^}]*)\\}`));
    if (rule?.[1]?.includes('infinite')) throw new Error(`${name} repeats its ${selector} entrance animation`);
  }
  if (name.startsWith('fathom-hero') && (!svg.includes('.ray-ambient') || !svg.includes('.fish-drift') || !svg.includes('bubble-float'))) throw new Error(`${name} is missing ambient water movement`);
  if (name.startsWith('fathom-hero') && (!svg.includes('@keyframes ray-enter') || !svg.includes('@keyframes coral-enter') || !svg.includes('@keyframes gauge-draw') || !svg.includes('--delay:2.35s') || !svg.includes('--delay:1.05s'))) throw new Error(`${name} is missing the staged cinematic entrance`);
  if (name.startsWith('fathom-end') && (!svg.includes('.wave-water') || !svg.includes('.buoy-bob'))) throw new Error(`${name} is missing animated surface or buoy movement`);
  if (name.startsWith('fathom-end') && (!svg.includes('.bottle-drift') || !svg.includes('r="17"'))) throw new Error(`${name} is missing bottle or moon details`);
  if (name.startsWith('fathom-dive') && (!svg.includes('.sonar-sweep') || !svg.includes('pathLength="1"'))) throw new Error(`${name} is missing the graph reveal or ambient sonar scan`);
  const { width, height } = await sharp(file).metadata();
  const expectedSize = name.startsWith('fathom-hero') ? [1280, 620] : name.startsWith('fathom-dive') ? [1280, 850] : [1280, 330];
  if (width !== expectedSize[0] || height !== expectedSize[1]) throw new Error(`${name} has unexpected dimensions ${width}x${height}`);
  await sharp(file).png().toBuffer();
}

const readme = await fs.readFile('README.md', 'utf8');
for (const [, relative] of readme.matchAll(/(?:src|srcset)="(profile\/cards\/[^" ]+)/g)) await fs.access(relative);
for (const name of ['fathom-hero','fathom-dive','fathom-end']) {
  if (!readme.includes(`profile/cards/${name}-light.svg`) || !readme.includes(`profile/cards/${name}-dark.svg`)) throw new Error(`README is missing a theme variant for ${name}`);
}
const config = JSON.parse(await fs.readFile('profile/config.json', 'utf8'));
if (config.projects.length !== 4) throw new Error(`Expected four configured public projects, found ${config.projects.length}`);
for (const project of config.projects) {
  if (!project.url.startsWith('https://github.com/daphimo/')) throw new Error(`Unexpected featured repository URL: ${project.url}`);
  if (!readme.includes(`](${project.url})`)) throw new Error(`README is missing the project link ${project.url}`);
}
console.log(`Validated ${svgFiles.length} Fathom SVGs, both themes, dimensions, rasterization, local resources, animations, README paths and public project links.`);
