export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  watchers_count: number;
  language: string | null;
  topics: string[];
  created_at: string;
  updated_at: string;
  pushed_at: string;
  owner: {
    login: string;
    avatar_url: string;
    html_url: string;
  };
  license: {
    spdx_id: string;
    name: string;
  } | null;
}

export interface GitHubSearchResponse {
  total_count: number;
  incomplete_results: boolean;
  items: GitHubRepo[];
}

export interface TrendingSnapshot {
  date: string;
  stars: number;
}

export interface RepoWithTrend extends GitHubRepo {
  stars_today?: number;
  stars_week?: number;
  trend?: TrendingSnapshot[];
}

export type SortOption = 'stars' | 'forks' | 'updated' | 'created';
export type OrderOption = 'desc' | 'asc';
export type TimeRange = 'daily' | 'weekly' | 'monthly';

export interface SearchFilters {
  query: string;
  language: string;
  topic: string;
  sort: SortOption;
  order: OrderOption;
  minStars: number;
  timeRange: TimeRange;
  page: number;
  perPage: number;
}

export const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  language: '',
  topic: '',
  sort: 'stars',
  order: 'desc',
  minStars: 100,
  timeRange: 'weekly',
  page: 1,
  perPage: 30,
};

export const POPULAR_LANGUAGES = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Java',
  'Go',
  'Rust',
  'C++',
  'C#',
  'PHP',
  'Ruby',
  'Swift',
  'Kotlin',
  'Dart',
  'Shell',
  'Lua',
];

export const POPULAR_TOPICS = [
  'machine-learning',
  'deep-learning',
  'web',
  'api',
  'cli',
  'devops',
  'database',
  'framework',
  'library',
  'tool',
  'ai',
  'llm',
  'react',
  'vue',
  'nextjs',
  'docker',
  'kubernetes',
];
