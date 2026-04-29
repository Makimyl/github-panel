import { X, Star, GitFork, Eye, ExternalLink, Calendar, Scale } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { GitHubRepo } from '../types/github';
import { useReadme } from '../hooks/useReadme';
import { formatNumber, formatDate, getLanguageColor } from '../utils/format';

interface Props {
  repo: GitHubRepo;
  onClose: () => void;
}

export function RepoDetail({ repo, onClose }: Props) {
  const { content, loading, error } = useReadme(
    repo.owner.login,
    repo.name,
    true
  );

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="detail-panel" onClick={(e) => e.stopPropagation()}>
        <div className="detail-header">
          <div className="detail-title-row">
            <img
              src={repo.owner.avatar_url}
              alt={repo.owner.login}
              className="detail-avatar"
            />
            <div>
              <h2 className="detail-name">{repo.full_name}</h2>
              {repo.description && (
                <p className="detail-desc">{repo.description}</p>
              )}
            </div>
          </div>
          <button className="detail-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="detail-stats">
          <div className="stat-badge stars-badge">
            <Star size={16} />
            <span>{formatNumber(repo.stargazers_count)} stars</span>
          </div>
          <div className="stat-badge">
            <GitFork size={16} />
            <span>{formatNumber(repo.forks_count)} forks</span>
          </div>
          <div className="stat-badge">
            <Eye size={16} />
            <span>{formatNumber(repo.watchers_count)} watchers</span>
          </div>
          {repo.license && (
            <div className="stat-badge">
              <Scale size={16} />
              <span>{repo.license.name}</span>
            </div>
          )}
          {repo.language && (
            <div className="stat-badge">
              <span
                className="language-dot"
                style={{ backgroundColor: getLanguageColor(repo.language) }}
              />
              <span>{repo.language}</span>
            </div>
          )}
          <div className="stat-badge">
            <Calendar size={16} />
            <span>Created {formatDate(repo.created_at)}</span>
          </div>
        </div>

        {repo.topics.length > 0 && (
          <div className="detail-topics">
            {repo.topics.map((topic) => (
              <span key={topic} className="topic-tag">
                {topic}
              </span>
            ))}
          </div>
        )}

        <div className="detail-actions">
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            <ExternalLink size={16} />
            View on GitHub
          </a>
          {repo.homepage && (
            <a
              href={repo.homepage}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <ExternalLink size={16} />
              Homepage
            </a>
          )}
        </div>

        <div className="detail-readme">
          <h3>README</h3>
          {loading && (
            <div className="readme-loading">
              <div className="spinner" />
              Loading README...
            </div>
          )}
          {error && <div className="readme-error">{error}</div>}
          {content && (
            <div className="markdown-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
