import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const files = (await fs.readdir('profile/cards')).filter((name) => name.endsWith('.svg'));
if (files.length !== 26) throw new Error(`Expected 26 themed cards, found ${files.length}`);
for (const name of files) {
  const file = path.join('profile/cards', name);
  const svg = await fs.readFile(file, 'utf8');
  if (!svg.startsWith('<svg ') || !svg.endsWith('</svg>')) throw new Error(`${name} is not a complete SVG document`);
  if (/<a(?:\s|>)/i.test(svg)) throw new Error(`${name} contains a clickable SVG element`);
  if (/infinite/i.test(svg)) throw new Error(`${name} contains a repeating animation`);
  if (!svg.includes('animation:build .42s') || !svg.includes('#C6FF3D')) throw new Error(`${name} is missing the one-time formation or lime accent`);
  const { width, height } = await sharp(file).metadata();
  if (!width || !height) throw new Error(`${name} has no intrinsic dimensions`);
  await sharp(file).png().toBuffer();
}
const { data: avatar, info: avatarInfo } = await sharp('profile/avatar.jpg').resize(40, 40, { fit: 'cover' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
for (const theme of ['light', 'dark']) {
  const header = await fs.readFile(path.join('profile/cards', `header-${theme}.svg`), 'utf8');
  let matchedOriginalColors = 0;
  const colors = new Set();
  for (let i = 0; i < 1600; i++) {
    const offset = i * avatarInfo.channels;
    const r = avatar[offset], g = avatar[offset + 1], b = avatar[offset + 2];
    if (0.2126 * r + 0.7152 * g + 0.0722 * b <= 238) colors.add(`rgb(${r} ${g} ${b})`);
  }
  for (const color of colors) if (header.includes(`fill="${color}"`)) matchedOriginalColors++;
  if (matchedOriginalColors < 100) throw new Error(`${theme} header does not preserve enough original avatar colors`);
}
const readme = await fs.readFile('README.md', 'utf8');
for (const [, relative] of readme.matchAll(/(?:src|srcset)="(profile\/cards\/[^" ]+)/g)) await fs.access(relative);
const config = JSON.parse(await fs.readFile('profile/config.json', 'utf8'));
if (config.projects.length !== 4) throw new Error(`Expected four configured public projects, found ${config.projects.length}`);
for (let i = 0; i < config.projects.length; i++) {
  for (const theme of ['light', 'dark']) {
    const file = path.join('profile/cards', `project-${i + 1}-${theme}.svg`);
    const { width, height } = await sharp(file).metadata();
    if (width !== 650 || height !== 240) throw new Error(`${file} has unexpected dimensions ${width}x${height}`);
  }
}
for (const project of config.projects) if (!readme.includes(`](${project.url})`)) throw new Error(`README is missing the project link ${project.url}`);
console.log(`Validated ${files.length} SVGs, dimensions, rasterization, one-time animations, original avatar colors, README paths, and all four project links/themes.`);
