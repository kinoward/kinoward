// Repository discovery is public-only, even with a developer's personal GitHub token.
import config from '../profile.config.ts';
import { fetchTokenUsage, type TokenUsage } from './vibe-usage.ts';
import { yearWindow, type Day } from './year-window.ts';

export interface Repo {
  name: string;
  description: string | null;
}

export interface ProfileData {
  generatedAt: string;
  followers: number;
  stars: number;
  repos: Repo[];
  contributions: {
    total: number;
    days: Day[];
    commits: number;
    pullRequests: number;
    issues: number;
    reviews: number;
    repositories: number;
    restricted: number;
  };
  tokenUsage?: TokenUsage;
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

const REPOSITORIES = `repositories(ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, first: 100, after: $after, orderBy: {field: NAME, direction: ASC}) {
  pageInfo { hasNextPage endCursor }
  nodes { name stargazerCount description isArchived }
}`;

interface CalendarDay {
  date: string;
  contributionCount: number;
}

function readCalendar(calendar: { totalContributions: number; weeks: { contributionDays: CalendarDay[] }[] }, dates: string[]) {
  const reported = new Map(calendar.weeks.flatMap(week => week.contributionDays.map(day => [day.date, day] as const)));
  // Match by date so any padding from calendar weeks stays outside the requested year.
  const days = dates.map(date => {
    const day = reported.get(date);
    if (!day) throw new Error(`GitHub contribution calendar is missing ${date}`);
    const count = day.contributionCount;
    if (!Number.isSafeInteger(count) || count < 0) {
      throw new Error(`GitHub returned an invalid contribution day for ${date}`);
    }
    return { date, count };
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
      followers { totalCount }
      contributionsCollection(from: $from, to: $to) {
        commits: totalCommitContributions
        pullRequests: totalPullRequestContributions
        issues: totalIssueContributions
        reviews: totalPullRequestReviewContributions
        repositories: totalRepositoryContributions
        restricted: restrictedContributionsCount
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount } }
        }
      }
      ${REPOSITORIES}
    }
  }`;
  // GitHub filters on calendar date labels. Converting local midnight to UTC would include the previous date.
  const { user: u } = await graphql(token, query, {
    login: config.login, after: null, from: `${dates[0]}T00:00:00Z`, to: `${dates.at(-1)}T23:59:59Z`,
  });
  const { contributionCalendar, ...details } = u.contributionsCollection;
  const contributions = { ...readCalendar(contributionCalendar, dates), ...details };
  let page = u.repositories;
  const repos: Repo[] = [];
  let stars = 0;
  while (true) {
    for (const { name, description, stargazerCount, isArchived } of page.nodes) {
      stars += stargazerCount;
      if (!isArchived) repos.push({ name, description });
    }
    if (!page.pageInfo.hasNextPage) break;
    const more = await graphql(token, `query Repositories($login: String!, $after: String!) {
      user(login: $login) { ${REPOSITORIES} }
    }`, { login: config.login, after: page.pageInfo.endCursor });
    page = more.user.repositories;
  }

  return {
    generatedAt,
    followers: u.followers.totalCount,
    stars,
    repos,
    contributions,
    tokenUsage: vibeKey ? await fetchTokenUsage(vibeKey, generatedAt) : undefined,
  };
}
