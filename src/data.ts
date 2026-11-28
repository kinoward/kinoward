// Fetch the public GitHub profile and the optional Vibe Usage daily totals.
import config from '../profile.config.ts';
import { fetchTokenUsage } from './vibe-usage.ts';
import { yearWindow, type Day } from './year-window.ts';

export type { Day } from './year-window.ts';

export interface Repo {
  name: string;
  stars: number;
  description: string | null;
  isFork: boolean;
  isArchived: boolean;
}

export interface ProfileData {
  generatedAt: string;
  createdAt: string;
  followers: number;
  stars: number; // owned, non-fork public repos
  repos: Repo[];
  contributions: { total: number; days: Day[] };
  languages: { name: string }[];
  tokenUsage?: { date: string; tokens: number }[];
}

async function graphql(token: string, query: string, variables: Record<string, string | null>) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-generator' },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GitHub GraphQL returned HTTP ${res.status}: ${await res.text()}`);
  const body = await res.json();
  if (body.errors) throw new Error(`GraphQL: ${JSON.stringify(body.errors)}`);
  return body.data;
}

const LANGUAGE_PAGE = `edges { size node { name } } pageInfo { hasNextPage endCursor }`;
const REPOSITORIES = `repositories(ownerAffiliations: OWNER, privacy: PUBLIC, first: 100, after: $after, orderBy: {field: NAME, direction: ASC}) {
  pageInfo { hasNextPage endCursor }
  nodes { id name stargazerCount description isFork isArchived languages(first: 20) { ${LANGUAGE_PAGE} } }
}`;

const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 } as const;

interface CalendarDay {
  date: string;
  contributionCount: number;
  contributionLevel: keyof typeof LEVELS;
}

function readContributions(calendar: { totalContributions: number; weeks: { contributionDays: CalendarDay[] }[] }, dates: string[]): ProfileData['contributions'] {
  const reported = new Map(calendar.weeks.flatMap(week => week.contributionDays.map(day => [day.date, day] as const)));
  // Match by date so any padding from calendar weeks stays outside the requested year.
  const days = dates.map(date => {
    const day = reported.get(date);
    if (!day) throw new Error(`GitHub contribution calendar is missing ${date}`);
    const count = day.contributionCount;
    const level = LEVELS[day.contributionLevel];
    if (!Number.isSafeInteger(count) || count < 0 || level === undefined) {
      throw new Error(`GitHub returned an invalid contribution day for ${date}`);
    }
    return { date, count, level };
  });
  const total = days.reduce((sum, day) => sum + day.count, 0);
  if (reported.size === days.length && total !== calendar.totalContributions) {
    throw new Error('GitHub contribution calendar total differs from the sum of its days');
  }
  return { total, days };
}

export async function fetchData(token: string, vibeKey?: string): Promise<ProfileData> {
  const generatedAt = new Date().toISOString();
  const { dates } = yearWindow(generatedAt);
  const query = `query Profile($login: String!, $after: String, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      createdAt
      followers { totalCount }
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount contributionLevel } }
        }
      }
      ${REPOSITORIES}
    }
  }`;
  // GitHub filters on calendar date labels. Converting local midnight to UTC would include the previous date.
  const { user: u } = await graphql(token, query, {
    login: config.login, after: null, from: `${dates[0]}T00:00:00Z`, to: `${dates.at(-1)}T23:59:59Z`,
  });
  const contributions = readContributions(u.contributionsCollection.contributionCalendar, dates);
  let page = u.repositories;
  const nodes = [...page.nodes];
  while (page.pageInfo.hasNextPage) {
    const more = await graphql(token, `query Repositories($login: String!, $after: String!) {
      user(login: $login) { ${REPOSITORIES} }
    }`, { login: config.login, after: page.pageInfo.endCursor });
    page = more.user.repositories;
    nodes.push(...page.nodes);
  }

  const repos: Repo[] = nodes.map((n) => ({
    name: n.name,
    stars: n.stargazerCount,
    description: n.description,
    isFork: n.isFork,
    isArchived: n.isArchived,
  }));
  const own = nodes.filter((n) => !n.isFork);

  const bytes = new Map<string, number>();
  for (const repo of own) {
    let languages = repo.languages;
    while (true) {
      for (const edge of languages.edges) bytes.set(edge.node.name, (bytes.get(edge.node.name) ?? 0) + edge.size);
      if (!languages.pageInfo.hasNextPage) break;
      const more = await graphql(token, `query RepositoryLanguages($id: ID!, $after: String!) {
        node(id: $id) { ... on Repository { languages(first: 100, after: $after) { ${LANGUAGE_PAGE} } } }
      }`, { id: repo.id, after: languages.pageInfo.endCursor });
      languages = more.node.languages;
    }
  }
  const languages = [...bytes]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name]) => ({ name }));

  return {
    generatedAt,
    createdAt: u.createdAt,
    followers: u.followers.totalCount,
    stars: own.reduce((s, n) => s + n.stargazerCount, 0),
    repos,
    contributions,
    languages,
    tokenUsage: vibeKey ? await fetchTokenUsage(vibeKey, generatedAt) : undefined,
  };
}
