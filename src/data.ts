// Repository discovery is public-only, even with a developer's personal GitHub token.
import config from '../profile.config.ts';
import { fetchTokenUsage, type TokenUsage } from './vibe-usage.ts';
import { yearWindow, type Day } from './year-window.ts';

export interface Repo {
  name: string;
  description: string | null;
}

export interface ProfileData {
  scope: 'public-repositories';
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
  };
  tokenUsage?: TokenUsage;
}

async function graphql(token: string, query: string, variables: Record<string, string | null>) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-generator' },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GitHub GraphQL returned HTTP ${res.status}`);
  const body = await res.json();
  if (body.errors) throw new Error('GitHub GraphQL reported errors while reading the profile.');
  return body.data;
}

const REPOSITORIES = `repositories(ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, first: 100, after: $after, orderBy: {field: NAME, direction: ASC}) {
  pageInfo { hasNextPage endCursor }
  nodes { visibility name stargazerCount description isArchived }
}`;

const activityKinds = ['commits', 'pullRequests', 'issues', 'reviews'] as const;
type ActivityKind = typeof activityKinds[number];
type Visibility = { visibility: string } | null;
type Page<T> = { nodes: T[]; pageInfo: { hasNextPage: boolean } };
type Activity = { occurredAt: string; commitCount?: number };
type Collection = Record<ActivityKind, {
  repository: Visibility;
  contributions: Page<Activity>;
}[]> & { repositories: Page<Activity & { repository: Visibility }> };

// The account calendar cannot be filtered by repository. Request only visibility and daily activity.
const EVENTS = `repository { visibility } contributions(first: 100) {
  pageInfo { hasNextPage } nodes { occurredAt }
}`;
const ACTIVITY = `query Activity($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      commits: commitContributionsByRepository(maxRepositories: 100) {
        repository { visibility }
        contributions(first: 100) { pageInfo { hasNextPage } nodes { occurredAt commitCount } }
      }
      pullRequests: pullRequestContributionsByRepository(maxRepositories: 100) { ${EVENTS} }
      issues: issueContributionsByRepository(maxRepositories: 100) { ${EVENTS} }
      reviews: pullRequestReviewContributionsByRepository(maxRepositories: 100) { ${EVENTS} }
      repositories: repositoryContributions(first: 100) {
        pageInfo { hasNextPage } nodes { occurredAt repository { visibility } }
      }
    }
  }
}`;

async function publicContributions(token: string, dates: string[]) {
  const days = dates.map(date => ({ date, count: 0 }));
  const byDate = new Map(days.map(day => [day.date, day]));
  const counts = { commits: 0, pullRequests: 0, issues: 0, reviews: 0, repositories: 0 };

  function add(kind: keyof typeof counts, event: Activity) {
    const day = byDate.get(event.occurredAt.slice(0, 10));
    if (!day) return;
    const count = kind === 'commits' ? event.commitCount : 1;
    if (count === undefined || !Number.isSafeInteger(count) || count < 0) {
      throw new Error('Invalid GitHub contribution count');
    }
    day.count += count;
    counts[kind] += count;
  }

  async function collect(range: string[]): Promise<void> {
    const { user } = await graphql(token, ACTIVITY, {
      login: config.login, from: `${range[0]}T00:00:00Z`, to: `${range.at(-1)}T23:59:59Z`,
    });
    const data: Collection = user.contributionsCollection;
    // Split before counting so a truncated response never produces a partial or duplicate total.
    if (data.repositories.pageInfo.hasNextPage || activityKinds.some(kind =>
      data[kind].length >= 100 || data[kind].some(group =>
        group.repository?.visibility === 'PUBLIC' && group.contributions.pageInfo.hasNextPage))) {
      if (range.length === 1) throw new Error('GitHub contribution limit reached for a single day');
      const mid = Math.floor(range.length / 2);
      await collect(range.slice(0, mid));
      await collect(range.slice(mid));
      return;
    }
    for (const kind of activityKinds) {
      for (const group of data[kind]) {
        if (group.repository?.visibility !== 'PUBLIC') continue;
        for (const event of group.contributions.nodes) add(kind, event);
      }
    }
    for (const event of data.repositories.nodes) {
      if (event.repository?.visibility === 'PUBLIC') add('repositories', event);
    }
  }

  await collect(dates);
  return { ...counts, days, total: days.reduce((sum, day) => sum + day.count, 0) };
}

export async function fetchData(token: string, vibeKey?: string): Promise<ProfileData> {
  const generatedAt = new Date().toISOString();
  const { dates } = yearWindow(generatedAt);
  const { user: u } = await graphql(token, `query Profile($login: String!, $after: String) {
    user(login: $login) { followers { totalCount } ${REPOSITORIES} }
  }`, { login: config.login, after: null });
  let page = u.repositories;
  const repos: Repo[] = [];
  let stars = 0;
  while (true) {
    for (const { visibility, name, description, stargazerCount, isArchived } of page.nodes) {
      if (visibility !== 'PUBLIC') continue;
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
    scope: 'public-repositories',
    generatedAt,
    followers: u.followers.totalCount,
    stars,
    repos,
    contributions: await publicContributions(token, dates),
    tokenUsage: vibeKey ? await fetchTokenUsage(vibeKey, generatedAt) : undefined,
  };
}
