import { useState } from 'react';
import { Key, X } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export function TokenDialog({ onClose }: Props) {
  const [token, setToken] = useState(
    () => localStorage.getItem('github_token') || ''
  );

  const handleSave = () => {
    if (token.trim()) {
      localStorage.setItem('github_token', token.trim());
    } else {
      localStorage.removeItem('github_token');
    }
    onClose();
    window.location.reload();
  };

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div
        className="token-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="token-header">
          <h3>
            <Key size={18} />
            GitHub Token
          </h3>
          <button className="detail-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <p className="token-hint">
          Add a GitHub personal access token to increase API rate limits from 10
          to 30 requests/minute. No scopes required for public repos.
        </p>
        <input
          type="password"
          className="token-input"
          placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
          value={token}
          onChange={(e) => setToken(e.target.value)}
        />
        <div className="token-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
