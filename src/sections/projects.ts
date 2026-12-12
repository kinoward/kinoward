import config, { type Group, type Project } from '../../profile.config.ts';
import type { Repo } from '../data.ts';
import { Doc, esc } from '../svg.ts';
import { PALETTES, type Mode } from '../theme.ts';

export function projectGroups(repos: Repo[], catalog: Group[] = config.groups) {
  const available = new Map(repos.map(repo => [repo.name.toLowerCase(), repo]));
  const groups: Group[] = [];
  for (const group of catalog) {
    const projects: Project[] = [];
    for (const project of group.projects) {
      const key = project.repo.toLowerCase();
      // A missing public repository is never silently reclassified as a private project.
      if (project.private || available.has(key)) projects.push(project);
      available.delete(key);
    }
    if (projects.length) groups.push({ title: group.title, projects });
  }
  if (available.size) {
    const projects = [...available.values()].map(({ name, description }) => ({ repo: name, desc: description ?? '' }));
    groups.push({ title: '其他项目', projects });
  }
  return groups;
}

export function projectCounts(groups: Group[]) {
  const all = groups.flatMap(group => group.projects);
  const locked = all.filter(item => item.private).length;
  return { open: all.length - locked, locked };
}

export function countLabel(groups: Group[]) {
  const { open, locked } = projectCounts(groups);
  return `${open} 个公开，${locked} 个私有`;
}

export async function renderCounts(mode: Mode, groups: Group[]) {
  const { open, locked } = projectCounts(groups);
  const doc = new Doc(150, 28, countLabel(groups));
  const fill = PALETTES[mode].sub;
  const label = (text: string, x: number) => doc.text(text, { x, y: 19, stack: 'zh', size: 12, anchor: 'end', fill });
  const lock = `<g transform="translate(77 8)" stroke="${fill}" stroke-width="1.2" fill="none">
    <rect x="1" y="5" width="10" height="7" rx="1.5"/><path d="M3 5V3.5a3 3 0 0 1 6 0V5"/></g>`;
  return doc.render(label(`${open} 个公开`, 61) + lock + label(`${locked} 个私有`, 149));
}

export function projectList(groups: Group[]) {
  return groups.map(({ title, projects }) => {
    const rows = projects.map(({ repo, desc, private: locked }) => {
      const name = esc(repo);
      const link = `https://github.com/${config.login}/${encodeURIComponent(repo)}`;
      const heading = locked ? `<strong>${name}</strong> 🔒` : `<a href="${link}"><strong>${name}</strong></a>`;
      return `  <li>${heading}${desc ? ' — ' + esc(desc) : ''}</li>`;
    });
    return `### ${title}\n\n<ul>\n${rows.join('\n')}\n</ul>`;
  }).join('\n\n');
}
