import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';
import { buildFathomCards, aggregateFathomData } from './fathom.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await fs.readFile(path.join(root, 'profile/config.json'), 'utf8'));
const cardsDir = path.join(root, 'profile/cards');
await fs.mkdir(cardsDir, { recursive: true });
let data = null;
try {
  data = JSON.parse(await fs.readFile(path.join(root, 'profile/data/github.json'), 'utf8'));
} catch (error) {
  console.warn(`GitHub profile data unavailable (${error.message}); missing metrics will be labeled unavailable.`);
}

const coverage = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,·:;!?+-/()[]%°’–—';
const subsetText = `${coverage} ${config.name} ${config.role} ${config.location} ${config.about.join(' ')} ${config.stack.join(' ')} ${config.projects.map((project) => `${project.name} ${project.description || ''} ${project.language}`).join(' ')} DIVE LOG FIELD NOTES CONTRIBUTIONS ACTIVE DAYS LONGEST STREAK FOLLOWERS PUBLIC STARS GITHUB AGE SPECIES SPOTTED LANGUAGE BYTES ON SONAR FEATURED REPOSITORIES SUNLIT TWILIGHT MIDNIGHT ABYSSAL HADAL UNAVAILABLE`;
let embeddedFont = null;
try {
  const fontUrl = 'https://raw.githubusercontent.com/JetBrains/JetBrainsMono/v2.304/fonts/ttf/JetBrainsMono-Regular.ttf';
  const response = await fetch(fontUrl);
  if (!response.ok) throw new Error(`font download returned ${response.status}`);
  embeddedFont = await subsetFont(Buffer.from(await response.arrayBuffer()), subsetText, { targetFormat: 'woff2' });
  await fs.writeFile(path.join(cardsDir, 'jetbrains-mono-subset.woff2'), embeddedFont);
  console.log('Generated pinned JetBrains Mono subset.');
} catch (error) {
  try { embeddedFont = await fs.readFile(path.join(cardsDir, 'jetbrains-mono-subset.woff2')); }
  catch { console.warn(`Font subset unavailable (${error.message}); SVGs use system monospace fallbacks.`); }
}

const generated = buildFathomCards(config, data);
const fontFace = embeddedFont
  ? `@font-face{font-family:'JetBrains Mono';src:url(data:font/woff2;base64,${embeddedFont.toString('base64')}) format('woff2');font-weight:400}`
  : '';
for (const [name, source] of Object.entries(generated)) {
  const svg = fontFace ? source.replace('<style>', `<style>${fontFace}`) : source;
  await fs.writeFile(path.join(cardsDir, name), svg);
}

const obsolete = [
  'about-dark.svg', 'about-light.svg', 'footer-dark.svg', 'footer-light.svg',
  'header-dark.svg', 'header-light.svg', 'languages-dark.svg', 'languages-light.svg',
  'links-dark.svg', 'links-light.svg', 'projects-dark.svg', 'projects-light.svg',
  'stack-dark.svg', 'stack-light.svg', 'stats-dark.svg', 'stats-light.svg',
  'streak-dark.svg', 'streak-light.svg',
  ...Array.from({ length: 4 }, (_, index) => [`project-${index + 1}-dark.svg`, `project-${index + 1}-light.svg`]).flat(),
];
for (const name of obsolete) await fs.rm(path.join(cardsDir, name), { force: true });

const escapeHtml = (value) => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const picture = (name, alt) => `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg"><img src="profile/cards/${name}-light.svg" alt="${escapeHtml(alt)}" width="1280" style="max-width:100%;height:auto"></picture>`;
const stats = aggregateFathomData(data);
const projects = config.projects.map((project) => {
  const metadata = data?.projects?.find((item) => item.url === project.url);
  const description = metadata?.repositoryDescription || project.description || 'No repository description provided by GitHub.';
  const language = metadata?.detectedLanguage || project.language || 'Language unavailable';
  const stars = Number.isFinite(metadata?.stars) ? `★ ${metadata.stars.toLocaleString('en-US')}` : 'Stars unavailable';
  return `- **[${escapeHtml(project.name)}](${project.url})** — ${escapeHtml(description)}  \n  <sub>${escapeHtml(language)} · ${stars}</sub>`;
}).join('\n');
const profileLink = config.links.github
  ? ` · <a href="${escapeHtml(config.links.github)}">GitHub · @${escapeHtml(config.username)}</a>`
  : '';
const range = stats.days.length ? `${stats.days[0].date} through ${stats.days.at(-1).date}` : 'the last 12 months';
const depth = Number.isFinite(stats.contributionCount) ? stats.contributionCount : null;
const zone = depth == null ? 'depth unavailable' : `${depth} m in the ${depth <= 200 ? 'sunlit' : depth <= 1000 ? 'twilight' : depth <= 4000 ? 'midnight' : depth <= 6000 ? 'abyssal' : 'hadal'} zone`;
const readme = `<p align="center">\n${picture('fathom-hero', `Cinematic underwater illustration for ${config.name}, with a contribution-grown reef and fish named for the four featured public repositories.`)}\n</p>\n\n<p align="center"><strong>${escapeHtml(config.name)}</strong> · ${escapeHtml(config.role)}<br>${escapeHtml(config.location)}${profileLink}</p>\n\n**On the surface.** ${escapeHtml(config.about[0] || 'Building fullstack applications and custom commerce experiences.')}\n\n**Currently diving into:** ${escapeHtml(config.about[1] || 'Exploring modern web development.')}\n\n<sub>In the kit: ${config.stack.map(escapeHtml).join(' · ')}</sub>\n\n#### Dive log\n\n<p align="center">\n${picture('fathom-dive', `Underwater dive log from ${range}: ${depth == null ? 'contribution total unavailable' : `${depth} contributions and ${stats.activeDays ?? 'unavailable'} active days`}. Includes a cumulative descent, language distribution, account metrics and repository sonar.`)}\n</p>\n\n<details>\n<summary><sub>Reading the dive log</sub></summary>\n\n- **The descent:** one metre per contribution, accumulated across ${range}. Bubbles mark days with at least one contribution.\n- **The reef:** each branch represents a week; its height follows that week’s contribution total, and its polyps mark active days.\n- **The logbook:** maximum depth is the contribution total. Other entries show active days, longest streak and dates, followers, public stars, and GitHub account age.\n- **Species spotted:** language share is calculated from byte sizes across public repositories.\n- **On sonar:** the four featured public repositories are shown with their fetched star counts.\n\n</details>\n\n#### Sightings\n\n${projects}\n\n<p align="center">\n${picture('fathom-end', `Underwater closing illustration for ${config.name}: a dive buoy and message bottle beside “Thanks for stopping by. Keep exploring. Keep building useful things.” Current contribution depth: ${zone}.`)}\n</p>\n`;
await fs.writeFile(path.join(root, 'README.md'), readme);
console.log('Rendered Fathom hero, dive log and closing illustrations in Light and Dark themes.');
