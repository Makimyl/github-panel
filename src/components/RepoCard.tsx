import { Star, GitFork, Eye, Scale, ExternalLink } from 'lucide-react';
import type { GitHubRepo } from '../types/github';
import { formatNumber, formatDate, getLanguageColor } from '../utils/format';

interface Props {
  repo: GitHubRepo;
  onClick: (repo: GitHubRepo) => void;
}

export function RepoCard({ repo, onClick }: Props) {
  return (
    <div className="repo-card" onClick={() => onClick(repo)}>
      <div className="repo-card-header">
        <img
          src={repo.owner.avatar_url}
          alt={repo.owner.login}
          className="repo-avatar"
          loading="lazy"
        />
        <div className="repo-title-group">
          <h3 className="repo-name">
            <span className="repo-owner">{repo.owner.login}</span>
            <span className="repo-sep">/</span>
            <span className="repo-project">{repo.name}</span>
          </h3>
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="repo-external"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {repo.description && (
        <p className="repo-description">{repo.description}</p>
      )}

      <div className="repo-topics">
        {repo.topics.slice(0, 5).map((topic) => (
          <span key={topic} className="topic-tag">
            {topic}
          </span>
        ))}
        {repo.topics.length > 5 && (
          <span className="topic-more">+{repo.topics.length - 5}</span>
        )}
      </div>

      <div className="repo-meta">
        {repo.language && (
          <span className="meta-item language">
            <span
              className="language-dot"
              style={{ backgroundColor: getLanguageColor(repo.language) }}
            />
            {repo.language}
          </span>
        )}
        <span className="meta-item stars">
          <Star size={14} />
          {formatNumber(repo.stargazers_count)}
        </span>
        <span className="meta-item forks">
          <GitFork size={14} />
          {formatNumber(repo.forks_count)}
        </span>
        <span className="meta-item watchers">
          <Eye size={14} />
          {formatNumber(repo.watchers_count)}
        </span>
        {repo.license && (
          <span className="meta-item license">
            <Scale size={14} />
            {repo.license.spdx_id}
          </span>
        )}
        <span className="meta-item updated">
          Updated {formatDate(repo.updated_at)}
        </span>
      </div>
    </div>
  );
}
