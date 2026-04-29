import { ChevronDown } from 'lucide-react';
import type { SearchFilters, SortOption, TimeRange } from '../types/github';
import { POPULAR_LANGUAGES, POPULAR_TOPICS } from '../types/github';

interface Props {
  filters: SearchFilters;
  onUpdate: (partial: Partial<SearchFilters>) => void;
  onApply: () => void;
}

export function FilterPanel({ filters, onUpdate, onApply }: Props) {
  return (
    <div className="filter-panel">
      <div className="filter-group">
        <label>Language</label>
        <div className="select-wrapper">
          <select
            value={filters.language}
            onChange={(e) => {
              onUpdate({ language: e.target.value, page: 1 });
              onApply();
            }}
          >
            <option value="">All Languages</option>
            {POPULAR_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
          <ChevronDown className="select-arrow" size={14} />
        </div>
      </div>

      <div className="filter-group">
        <label>Topic</label>
        <div className="select-wrapper">
          <select
            value={filters.topic}
            onChange={(e) => {
              onUpdate({ topic: e.target.value, page: 1 });
              onApply();
            }}
          >
            <option value="">All Topics</option>
            {POPULAR_TOPICS.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
          <ChevronDown className="select-arrow" size={14} />
        </div>
      </div>

      <div className="filter-group">
        <label>Sort</label>
        <div className="select-wrapper">
          <select
            value={filters.sort}
            onChange={(e) => {
              onUpdate({ sort: e.target.value as SortOption, page: 1 });
              onApply();
            }}
          >
            <option value="stars">Stars</option>
            <option value="forks">Forks</option>
            <option value="updated">Recently Updated</option>
            <option value="created">Newest</option>
          </select>
          <ChevronDown className="select-arrow" size={14} />
        </div>
      </div>

      <div className="filter-group">
        <label>Time Range</label>
        <div className="select-wrapper">
          <select
            value={filters.timeRange}
            onChange={(e) => {
              onUpdate({ timeRange: e.target.value as TimeRange, page: 1 });
              onApply();
            }}
          >
            <option value="daily">Today</option>
            <option value="weekly">This Week</option>
            <option value="monthly">This Month</option>
          </select>
          <ChevronDown className="select-arrow" size={14} />
        </div>
      </div>

      <div className="filter-group">
        <label>Min Stars</label>
        <div className="select-wrapper">
          <select
            value={filters.minStars}
            onChange={(e) => {
              onUpdate({ minStars: Number(e.target.value), page: 1 });
              onApply();
            }}
          >
            <option value={0}>Any</option>
            <option value={10}>10+</option>
            <option value={50}>50+</option>
            <option value={100}>100+</option>
            <option value={500}>500+</option>
            <option value={1000}>1k+</option>
            <option value={5000}>5k+</option>
            <option value={10000}>10k+</option>
          </select>
          <ChevronDown className="select-arrow" size={14} />
        </div>
      </div>
    </div>
  );
}
