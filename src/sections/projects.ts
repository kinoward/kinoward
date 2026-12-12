import config, { type Group, type Project } from '../../profile.config.ts';
import type { Repo } from '../data.ts';
import { esc } from '../svg.ts';

export function projectGroups(repos: Repo[], catalog: Group[] = config.groups) {
  const available = new Map(repos.map(repo => [repo.name.toLowerCase(), repo]));
  const groups: Group[] = [];
  for (const group of catalog) {
    const projects: Project[] = [];
    for (const project of group.projects) {
      const key = project.repo.toLowerCase();
      const repo = available.get(key);
      if (!repo) continue;
      projects.push({ repo: repo.name, desc: project.desc });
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

export function projectCount(groups: Group[]) {
  return groups.reduce((sum, group) => sum + group.projects.length, 0);
}

export function projectList(groups: Group[]) {
  return groups.map(({ title, projects }) => {
    const rows = projects.map(({ repo, desc }) => {
      const name = esc(repo);
      const link = `https://github.com/${config.login}/${encodeURIComponent(repo)}`;
      const heading = `<a href="${link}"><strong>${name}</strong></a>`;
      return `  <li>${heading}${desc ? ' — ' + esc(desc) : ''}</li>`;
    });
    return `### ${title}\n\n<ul>\n${rows.join('\n')}\n</ul>`;
  }).join('\n\n');
}
