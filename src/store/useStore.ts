import { useCallback, useEffect, useReducer, useRef } from 'react';
import type {
  GitHubRepo,
  SearchFilters,
  TimeRange,
} from '../types/github';
import { DEFAULT_FILTERS } from '../types/github';
import { searchRepos, getTrendingRepos } from '../services/github';

interface AppState {
  repos: GitHubRepo[];
  trendingRepos: GitHubRepo[];
  filters: SearchFilters;
  totalCount: number;
  loading: boolean;
  trendingLoading: boolean;
  error: string | null;
  selectedRepo: GitHubRepo | null;
  autoRefreshEnabled: boolean;
  lastFetchTime: number | null;
}

type Action =
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_TRENDING_LOADING'; loading: boolean }
  | { type: 'SET_REPOS'; repos: GitHubRepo[]; totalCount: number }
  | { type: 'APPEND_REPOS'; repos: GitHubRepo[]; totalCount: number }
  | { type: 'SET_TRENDING'; repos: GitHubRepo[] }
  | { type: 'SET_ERROR'; error: string | null }
  | { type: 'SET_FILTERS'; filters: Partial<SearchFilters> }
  | { type: 'SET_SELECTED_REPO'; repo: GitHubRepo | null }
  | { type: 'TOGGLE_AUTO_REFRESH' }
  | { type: 'SET_LAST_FETCH_TIME' };

const initialState: AppState = {
  repos: [],
  trendingRepos: [],
  filters: DEFAULT_FILTERS,
  totalCount: 0,
  loading: false,
  trendingLoading: false,
  error: null,
  selectedRepo: null,
  autoRefreshEnabled: true,
  lastFetchTime: null,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.loading };
    case 'SET_TRENDING_LOADING':
      return { ...state, trendingLoading: action.loading };
    case 'SET_REPOS':
      return {
        ...state,
        repos: action.repos,
        totalCount: action.totalCount,
        loading: false,
        error: null,
      };
    case 'APPEND_REPOS':
      return {
        ...state,
        repos: [...state.repos, ...action.repos],
        totalCount: action.totalCount,
        loading: false,
      };
    case 'SET_TRENDING':
      return {
        ...state,
        trendingRepos: action.repos,
        trendingLoading: false,
      };
    case 'SET_ERROR':
      return { ...state, error: action.error, loading: false };
    case 'SET_FILTERS':
      return {
        ...state,
        filters: { ...state.filters, ...action.filters },
      };
    case 'SET_SELECTED_REPO':
      return { ...state, selectedRepo: action.repo };
    case 'TOGGLE_AUTO_REFRESH':
      return { ...state, autoRefreshEnabled: !state.autoRefreshEnabled };
    case 'SET_LAST_FETCH_TIME':
      return { ...state, lastFetchTime: Date.now() };
    default:
      return state;
  }
}

const CACHE_KEY = 'github_stars_cache';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function loadCache(): { repos: GitHubRepo[]; totalCount: number; timestamp: number } | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    if (Date.now() - cached.timestamp > CACHE_TTL) {
      sessionStorage.removeItem(CACHE_KEY);
      return null;
    }
    return cached;
  } catch {
    return null;
  }
}

function saveCache(repos: GitHubRepo[], totalCount: number) {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ repos, totalCount, timestamp: Date.now() })
    );
  } catch {
    // sessionStorage might be full
  }
}

export function useAppStore() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchRepos = useCallback(
    async (filters: SearchFilters, append = false) => {
      dispatch({ type: 'SET_LOADING', loading: true });
      dispatch({ type: 'SET_ERROR', error: null });

      try {
        const data = await searchRepos(filters);

        if (append) {
          dispatch({
            type: 'APPEND_REPOS',
            repos: data.items,
            totalCount: data.total_count,
          });
        } else {
          dispatch({
            type: 'SET_REPOS',
            repos: data.items,
            totalCount: data.total_count,
          });
          saveCache(data.items, data.total_count);
        }

        dispatch({ type: 'SET_LAST_FETCH_TIME' });
      } catch (err) {
        dispatch({
          type: 'SET_ERROR',
          error: err instanceof Error ? err.message : 'Unknown error',
        });
      }
    },
    []
  );

  const fetchTrending = useCallback(
    async (language: string = '', timeRange: TimeRange = 'weekly') => {
      dispatch({ type: 'SET_TRENDING_LOADING', loading: true });
      try {
        const data = await getTrendingRepos(language, timeRange);
        dispatch({ type: 'SET_TRENDING', repos: data.items });
      } catch {
        dispatch({ type: 'SET_TRENDING', repos: [] });
      }
    },
    []
  );

  const updateFilters = useCallback(
    (partial: Partial<SearchFilters>) => {
      dispatch({ type: 'SET_FILTERS', filters: partial });
    },
    []
  );

  const selectRepo = useCallback((repo: GitHubRepo | null) => {
    dispatch({ type: 'SET_SELECTED_REPO', repo });
  }, []);

  const toggleAutoRefresh = useCallback(() => {
    dispatch({ type: 'TOGGLE_AUTO_REFRESH' });
  }, []);

  const loadMore = useCallback(() => {
    const nextPage = state.filters.page + 1;
    dispatch({ type: 'SET_FILTERS', filters: { page: nextPage } });
    fetchRepos({ ...state.filters, page: nextPage }, true);
  }, [state.filters, fetchRepos]);

  // Initial load from cache or fetch
  useEffect(() => {
    const cached = loadCache();
    if (cached) {
      dispatch({
        type: 'SET_REPOS',
        repos: cached.repos,
        totalCount: cached.totalCount,
      });
    } else {
      fetchRepos(state.filters);
    }
    fetchTrending();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto refresh every 5 minutes
  useEffect(() => {
    if (state.autoRefreshEnabled) {
      intervalRef.current = setInterval(
        () => {
          fetchRepos(state.filters);
          fetchTrending();
        },
        5 * 60 * 1000
      );
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [state.autoRefreshEnabled, state.filters, fetchRepos, fetchTrending]);

  return {
    state,
    fetchRepos,
    fetchTrending,
    updateFilters,
    selectRepo,
    toggleAutoRefresh,
    loadMore,
  };
}
