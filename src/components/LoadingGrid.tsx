export function LoadingGrid() {
  return (
    <div className="repo-grid">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="repo-card skeleton-card">
          <div className="skeleton-header">
            <div className="skeleton skeleton-avatar" />
            <div className="skeleton skeleton-title" />
          </div>
          <div className="skeleton skeleton-text" />
          <div className="skeleton skeleton-text short" />
          <div className="skeleton-meta">
            <div className="skeleton skeleton-badge" />
            <div className="skeleton skeleton-badge" />
            <div className="skeleton skeleton-badge" />
          </div>
        </div>
      ))}
    </div>
  );
}
