import type {
  GitHubSearchResponse,
  GitHubRepo,
  SearchFilters,
  TimeRange,
} from '../types/github';

const BASE_URL = 'https://api.github.com';

function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: 'application/vnd.github.v3+json',
  };
  const token = localStorage.getItem('github_token');
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function getDateRange(timeRange: TimeRange): string {
  const now = new Date();
  let daysAgo: number;
  switch (timeRange) {
    case 'daily':
      daysAgo = 1;
      break;
    case 'weekly':
      daysAgo = 7;
      break;
    case 'monthly':
      daysAgo = 30;
      break;
  }
  const past = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  return past.toISOString().split('T')[0];
}

function buildSearchQuery(filters: SearchFilters): string {
  const parts: string[] = [];

  if (filters.query) {
    parts.push(filters.query);
  }

  if (filters.minStars > 0) {
    parts.push(`stars:>=${filters.minStars}`);
  }

  if (filters.language) {
    parts.push(`language:${filters.language}`);
  }

  if (filters.topic) {
    parts.push(`topic:${filters.topic}`);
  }

  // For trending: filter by recently created/pushed
  const dateStr = getDateRange(filters.timeRange);
  parts.push(`pushed:>=${dateStr}`);

  return parts.join(' ');
}

export async function searchRepos(
  filters: SearchFilters
): Promise<GitHubSearchResponse> {
  const q = buildSearchQuery(filters);
  const params = new URLSearchParams({
    q,
    sort: filters.sort,
    order: filters.order,
    page: String(filters.page),
    per_page: String(filters.perPage),
  });

  const res = await fetch(`${BASE_URL}/search/repositories?${params}`, {
    headers: getHeaders(),
  });

  if (!res.ok) {
    if (res.status === 403) {
      const remaining = res.headers.get('X-RateLimit-Remaining');
      if (remaining === '0') {
        const resetTime = res.headers.get('X-RateLimit-Reset');
        const resetDate = resetTime
          ? new Date(Number(resetTime) * 1000).toLocaleTimeString()
          : 'soon';
        throw new Error(
          `GitHub API rate limit exceeded. Resets at ${resetDate}. Add a GitHub token to increase limits.`
        );
      }
    }
    throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export async function getRepoReadme(
  owner: string,
  repo: string
): Promise<string> {
  const res = await fetch(`${BASE_URL}/repos/${owner}/${repo}/readme`, {
    headers: {
      ...getHeaders(),
      Accept: 'application/vnd.github.v3.raw',
    },
  });

  if (!res.ok) {
    if (res.status === 404) {
      return '*No README found for this repository.*';
    }
    throw new Error(`Failed to fetch README: ${res.status}`);
  }

  return res.text();
}

export async function getRepoDetails(
  owner: string,
  repo: string
): Promise<GitHubRepo> {
  const res = await fetch(`${BASE_URL}/repos/${owner}/${repo}`, {
    headers: getHeaders(),
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch repo details: ${res.status}`);
  }

  return res.json();
}

export async function getTrendingRepos(
  language: string = '',
  timeRange: TimeRange = 'weekly'
): Promise<GitHubSearchResponse> {
  const dateStr = getDateRange(timeRange);
  const parts = [`created:>=${dateStr}`, 'stars:>=10'];

  if (language) {
    parts.push(`language:${language}`);
  }

  const q = parts.join(' ');
  const params = new URLSearchParams({
    q,
    sort: 'stars',
    order: 'desc',
    per_page: '30',
  });

  const res = await fetch(`${BASE_URL}/search/repositories?${params}`, {
    headers: getHeaders(),
  });

  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export function getRateLimit(): Promise<{
  limit: number;
  remaining: number;
  reset: number;
}> {
  return fetch(`${BASE_URL}/rate_limit`, {
    headers: getHeaders(),
  })
    .then((res) => res.json())
    .then((data) => data.rate);
}
