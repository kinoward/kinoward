// Fetches everything the profile shows from the GitHub API (GraphQL + public events).
import config from '../profile.config.ts';

export interface Repo {
  name: string;
  stars: number;
  pushedAt: string;
  language: string | null;
  isFork: boolean;
}

export interface Day {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface LogLine {
  at: string; // ISO time
  text: string;
}

export interface ProfileData {
  generatedAt: string;
  createdAt: string;
  followers: number;
  publicRepos: number; // including forks, as on the profile page
  stars: number; // owned, non-fork public repos
  repos: Repo[];
  calendar: { total: number; days: Day[] };
  languages: { name: string; share: number }[];
  log: LogLine[];
}

const LEVEL: Record<string, Day['level']> = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

async function gh(path: string, token: string, init?: RequestInit) {
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: { authorization: `bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'profile-generator', ...init?.headers },
  });
  if (!res.ok) throw new Error(`GitHub API ${path} → HTTP ${res.status}: ${await res.text()}`);
  return res.json();
}

export async function fetchData(token: string): Promise<ProfileData> {
  const query = `query($login: String!) {
    user(login: $login) {
      createdAt
      followers { totalCount }
      all: repositories(ownerAffiliations: OWNER, privacy: PUBLIC) { totalCount }
      repositories(ownerAffiliations: OWNER, privacy: PUBLIC, first: 100, orderBy: {field: PUSHED_AT, direction: DESC}) {
        nodes { name stargazerCount pushedAt isFork primaryLanguage { name } languages(first: 20) { edges { size node { name } } } }
      }
      contributionsCollection {
        contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } }
      }
    }
  }`;
  const body = await gh('/graphql', token, { method: 'POST', body: JSON.stringify({ query, variables: { login: config.login } }) });
  if (body.errors) throw new Error(`GraphQL: ${JSON.stringify(body.errors)}`);
  const u = body.data.user;

  const repos: Repo[] = u.repositories.nodes.map((n: any) => ({
    name: n.name,
    stars: n.stargazerCount,
    pushedAt: n.pushedAt,
    language: n.primaryLanguage?.name ?? null,
    isFork: n.isFork,
  }));
  const own = u.repositories.nodes.filter((n: any) => !n.isFork);

  const bytes = new Map<string, number>();
  for (const n of own) for (const e of n.languages.edges) bytes.set(e.node.name, (bytes.get(e.node.name) ?? 0) + e.size);
  const totalBytes = [...bytes.values()].reduce((a, b) => a + b, 0);
  const languages = [...bytes]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, size]) => ({ name, share: size / totalBytes }));

  const cal = u.contributionsCollection.contributionCalendar;
  const days: Day[] = cal.weeks.flatMap((w: any) =>
    w.contributionDays.map((d: any) => ({ date: d.date, count: d.contributionCount, level: LEVEL[d.contributionLevel] ?? 0 })),
  );

  return {
    generatedAt: new Date().toISOString(),
    createdAt: u.createdAt,
    followers: u.followers.totalCount,
    publicRepos: u.all.totalCount,
    stars: own.reduce((s: number, n: any) => s + n.stargazerCount, 0),
    repos,
    calendar: { total: cal.totalContributions, days },
    languages,
    log: await fetchLog(token),
  };
}

/**
 * Recent public activity as short Chinese log lines, oldest first. Activity in your own repos comes
 * first; stars on other people's repos only fill remaining slots. Push events need one extra call
 * for the commit message, and merge commits are skipped (the PR line already covers them).
 */
async function fetchLog(token: string): Promise<LogLine[]> {
  const LIMIT = 5;
  const events: any[] = await gh(`/users/${config.login}/events/public?per_page=100`, token);
  events.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  const own = (e: any) => e.repo.name.startsWith(`${config.login}/`);
  const short = (repo: string) => repo.replace(`${config.login}/`, '');
  const mine: LogLine[] = [];
  const stars: LogLine[] = [];
  const seen = new Set<string>();
  const add = (list: LogLine[], at: string, text: string) => {
    if (seen.has(text)) return;
    seen.add(text);
    list.push({ at, text });
  };
  for (const e of events) {
    if (mine.length >= LIMIT) break;
    if (e.type === 'ReleaseEvent' && own(e)) add(mine, e.created_at, `发布 ${short(e.repo.name)} ${e.payload.release?.tag_name ?? ''}`.trim());
    else if (e.type === 'PushEvent' && own(e) && e.payload.head) {
      const c = await gh(`/repos/${e.repo.name}/commits/${e.payload.head}`, token).catch(() => null);
      const msg: string | undefined = c?.commit?.message?.split('\n')[0];
      if (msg?.startsWith('Merge ')) continue;
      add(mine, e.created_at, msg ? `推送 ${short(e.repo.name)} · ${msg}` : `推送 ${short(e.repo.name)}`);
    } else if (e.type === 'PullRequestEvent' && own(e)) {
      const action = e.payload.action;
      const verb = action === 'merged' || e.payload.pull_request?.merged ? '合并' : action === 'opened' ? '提交' : '更新';
      add(mine, e.created_at, `${verb} PR ${short(e.repo.name)}#${e.payload.number}`);
    } else if (e.type === 'CreateEvent' && e.payload.ref_type === 'repository') add(mine, e.created_at, `新建仓库 ${short(e.repo.name)}`);
    else if (e.type === 'WatchEvent' && stars.length < LIMIT) add(stars, e.created_at, `Star ${e.repo.name}`);
  }
  return [...mine, ...stars]
    .slice(0, LIMIT)
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}
