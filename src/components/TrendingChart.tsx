import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import type { GitHubRepo } from '../types/github';
import { formatNumber, getLanguageColor } from '../utils/format';

interface Props {
  repos: GitHubRepo[];
  loading: boolean;
}

export function TrendingChart({ repos, loading }: Props) {
  const chartData = repos.slice(0, 15).map((repo) => ({
    name: repo.name.length > 16 ? repo.name.slice(0, 14) + '…' : repo.name,
    fullName: repo.full_name,
    stars: repo.stargazers_count,
    language: repo.language || 'Unknown',
    color: getLanguageColor(repo.language || ''),
  }));

  if (loading) {
    return (
      <div className="trending-section">
        <h2 className="section-title">
          <TrendingUp size={20} />
          Trending Now
        </h2>
        <div className="chart-skeleton">
          <div className="spinner" />
          Loading trending data...
        </div>
      </div>
    );
  }

  if (chartData.length === 0) {
    return null;
  }

  return (
    <div className="trending-section">
      <h2 className="section-title">
        <TrendingUp size={20} />
        Trending Now — New repos gaining stars fast
      </h2>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 20, bottom: 60, left: 20 }}
          >
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
              angle={-35}
              textAnchor="end"
              interval={0}
            />
            <YAxis
              tickFormatter={(v: number) => formatNumber(v)}
              tick={{ fontSize: 12, fill: 'var(--text-secondary)' }}
            />
            <Tooltip
              formatter={(value) => [
                formatNumber(Number(value)) + ' stars',
                'Stars',
              ]}
              labelFormatter={(_label, payload) => {
                const first = payload?.[0]?.payload as { fullName?: string } | undefined;
                return first?.fullName || '';
              }}
              contentStyle={{
                background: 'var(--card-bg)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                fontSize: '13px',
              }}
            />
            <Bar dataKey="stars" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, idx) => (
                <Cell key={idx} fill={entry.color} fillOpacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
