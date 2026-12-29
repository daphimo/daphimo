import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await fs.readFile(path.join(root, 'profile/config.json'), 'utf8'));
const token = process.env.GITHUB_TOKEN;

if (!token) {
  console.log('GITHUB_TOKEN is not set; skipping GitHub data fetch. Rendering will use visibly labeled sample data.');
  process.exit(0);
}

const end = new Date();
const start = new Date(end);
start.setUTCFullYear(end.getUTCFullYear() - 1);
const isoDay = (date) => date.toISOString().slice(0, 10);
const query = `query($login:String!){ user(login:$login){ name login createdAt followers{totalCount} repositories(ownerAffiliations:OWNER, first:100, privacy:PUBLIC){totalCount nodes{name stargazerCount primaryLanguage{name} languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}} contributionsCollection(from:"${isoDay(start)}T00:00:00Z",to:"${isoDay(end)}T23:59:59Z"){contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}} totalCommitContributions restrictedContributionsCount} pullRequests(first:100,states:MERGED){totalCount} issues(first:100,states:CLOSED){totalCount} } }`;

try {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-cards-builder' },
    body: JSON.stringify({ query, variables: { login: config.username } }),
  });
  const payload = await response.json();
  if (!response.ok || payload.errors?.length) throw new Error(payload.errors?.map((e) => e.message).join('; ') || `GitHub returned ${response.status}`);
  const user = payload.data?.user;
  if (!user) throw new Error(`GitHub user ${config.username} was not found`);
  const contributions = user.contributionsCollection;
  const days = contributions.contributionCalendar.weeks.flatMap((week) => week.contributionDays);
  let longest = { count: 0, start: '', end: '' }, run = { count: 0, start: '', end: '' };
  for (const day of days) {
    if (day.contributionCount > 0) {
      if (!run.count) run.start = day.date;
      run.count += 1; run.end = day.date;
      if (run.count > longest.count) longest = { ...run };
    } else run = { count: 0, start: '', end: '' };
  }
  let currentStreak = 0;
  for (const day of [...days].reverse()) { if (!day.contributionCount) break; currentStreak += 1; }
  const repositories = user.repositories.nodes;
  const languages = new Map();
  for (const repo of repositories) for (const edge of repo.languages.edges) languages.set(edge.node.name, (languages.get(edge.node.name) || 0) + edge.size);
  const projects = await Promise.all(config.projects.map(async (project) => {
    const slug = project.url.replace(/^https:\/\/github\.com\//, '').replace(/\/$/, '');
    try {
      const res = await fetch(`https://api.github.com/repos/${slug}`, { headers: { Authorization: `Bearer ${token}`, 'User-Agent': 'profile-cards-builder', Accept: 'application/vnd.github+json' } });
      if (!res.ok) return { ...project, detectedLanguage: null, repositoryDescription: null, stars: null, available: false };
      const repo = await res.json();
      return { ...project, detectedLanguage: repo.language, repositoryDescription: repo.description, stars: repo.stargazers_count, available: true };
    } catch { return { ...project, detectedLanguage: null, repositoryDescription: null, stars: null, available: false }; }
  }));
  const data = {
    source: 'github', fetchedAt: new Date().toISOString(), createdAt: user.createdAt, followers: user.followers.totalCount,
    contributions: contributions.contributionCalendar.totalContributions,
    activeDays: days.filter((day) => day.contributionCount > 0).length,
    commits: contributions.totalCommitContributions, pullRequests: user.pullRequests.totalCount,
    issues: user.issues.totalCount, stars: repositories.reduce((sum, repo) => sum + repo.stargazerCount, 0),
    repositories: user.repositories.totalCount, currentStreak, longestStreak: longest,
    calendar: days, languages: [...languages].map(([name, bytes]) => ({ name, bytes })).sort((a, b) => b.bytes - a.bytes), projects,
  };
  await fs.mkdir(path.join(root, 'profile/data'), { recursive: true });
  await fs.writeFile(path.join(root, 'profile/data/github.json'), `${JSON.stringify(data, null, 2)}\n`);
  console.log(`Fetched public GitHub data for ${config.username}.`);
} catch (error) {
  console.error(`GitHub data fetch failed: ${error.message}`);
  process.exitCode = 1;
}
