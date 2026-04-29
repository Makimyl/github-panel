import { useCallback } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useAppStore } from './store/useStore';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { FilterPanel } from './components/FilterPanel';
import { RepoCard } from './components/RepoCard';
import { RepoDetail } from './components/RepoDetail';
import { TrendingChart } from './components/TrendingChart';
import { LoadingGrid } from './components/LoadingGrid';
import { formatNumber } from './utils/format';
import './App.css';

function App() {
  const {
    state,
    fetchRepos,
    updateFilters,
    selectRepo,
    toggleAutoRefresh,
    loadMore,
  } = useAppStore();

  const handleSearch = useCallback(() => {
    fetchRepos({ ...state.filters, page: 1 });
    updateFilters({ page: 1 });
  }, [state.filters, fetchRepos, updateFilters]);

  const handleQueryChange = useCallback(
    (query: string) => {
      updateFilters({ query });
    },
    [updateFilters]
  );

  const hasMore = state.repos.length < state.totalCount;

  return (
    <div className="app">
      <Header
        autoRefresh={state.autoRefreshEnabled}
        onToggleRefresh={toggleAutoRefresh}
        lastFetchTime={state.lastFetchTime}
      />

      <main className="app-main">
        <div className="search-section">
          <SearchBar
            value={state.filters.query}
            onChange={handleQueryChange}
            onSubmit={handleSearch}
          />
          <FilterPanel
            filters={state.filters}
            onUpdate={updateFilters}
            onApply={handleSearch}
          />
        </div>

        <TrendingChart
          repos={state.trendingRepos}
          loading={state.trendingLoading}
        />

        <div className="results-header">
          <h2>
            {state.totalCount > 0
              ? `${formatNumber(state.totalCount)} repositories found`
              : state.loading
                ? 'Searching...'
                : 'No results'}
          </h2>
        </div>

        {state.error && (
          <div className="error-banner">
            <AlertCircle size={18} />
            <span>{state.error}</span>
          </div>
        )}

        {state.loading && state.repos.length === 0 ? (
          <LoadingGrid />
        ) : (
          <>
            <div className="repo-grid">
              {state.repos.map((repo) => (
                <RepoCard
                  key={repo.id}
                  repo={repo}
                  onClick={selectRepo}
                />
              ))}
            </div>

            {hasMore && (
              <div className="load-more">
                <button
                  className="btn btn-primary load-more-btn"
                  onClick={loadMore}
                  disabled={state.loading}
                >
                  {state.loading ? (
                    <>
                      <Loader2 size={16} className="spin" />
                      Loading...
                    </>
                  ) : (
                    'Load More'
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {state.selectedRepo && (
        <RepoDetail
          repo={state.selectedRepo}
          onClose={() => selectRepo(null)}
        />
      )}
    </div>
  );
}

export default App;
