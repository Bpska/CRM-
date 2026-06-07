import React from 'react';

interface SkeletonLoaderProps {
  rows?: number;
  type?: 'table' | 'card' | 'stats';
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ rows = 5, type = 'table' }) => {
  if (type === 'stats') {
    return (
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="stat-card" style={{ minHeight: 140 }}>
            <div className="skeleton skeleton-avatar" style={{ width: 44, height: 44, borderRadius: 10, marginBottom: 16 }} />
            <div className="skeleton skeleton-text" style={{ width: '50%', height: 28 }} />
            <div className="skeleton skeleton-text short" style={{ marginTop: 8 }} />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'card') {
    return (
      <div className="card">
        <div className="skeleton skeleton-text medium" style={{ height: 18, marginBottom: 20 }} />
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} style={{ marginBottom: 14 }}>
            <div className="skeleton skeleton-text full" />
            <div className="skeleton skeleton-text short" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 0 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton-row">
          <div className="skeleton skeleton-avatar" />
          <div style={{ flex: 1 }}>
            <div className="skeleton skeleton-text medium" />
            <div className="skeleton skeleton-text short" />
          </div>
          <div className="skeleton skeleton-text" style={{ width: 80 }} />
          <div className="skeleton skeleton-text" style={{ width: 60 }} />
        </div>
      ))}
    </div>
  );
};

export default SkeletonLoader;
