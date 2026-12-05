import React from "react";
import { CATEGORY_META } from "../constants";
import "../css/stats.css";

export default function Stats({ stats, winRate, onClose, onReset }) {
  const categoryEntries = Object.entries(stats.categoryStats || {});

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-modal-title"
    >
      <div className="modal-sheet stats-sheet" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close statistics"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="18" height="18" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <h2 id="stats-modal-title" className="modal-title">
          Your Statistics
        </h2>
        <p className="modal-subtitle">
          Saved locally on this device · {stats.coins} tokens available
        </p>

        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-value">{stats.gamesPlayed}</span>
            <span className="stat-label">Played</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.gamesWon}</span>
            <span className="stat-label">Won</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{winRate}%</span>
            <span className="stat-label">Win Rate</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.currentStreak}</span>
            <span className="stat-label">Streak</span>
          </div>
          <div className="stat-card stat-highlight">
            <span className="stat-value">{stats.bestStreak}</span>
            <span className="stat-label">Best Streak</span>
          </div>
        </div>

        <div className="stats-categories">
          <h3>Realm Performance</h3>
          <div className="category-stats-list">
            {categoryEntries.map(([catKey, data]) => {
              const pct =
                data.played > 0 ? Math.round((data.won / data.played) * 100) : 0;
              const label =
                CATEGORY_META[catKey]?.name ||
                (catKey === "custom" ? "Custom Realms" : catKey);
              return (
                <div key={catKey} className="category-stat-row">
                  <span className="cat-stat-name">{label}</span>
                  <div className="cat-bar-track">
                    <div
                      className="cat-bar-fill"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="cat-stat-ratio">
                    {data.won}/{data.played}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-ghost stats-reset-btn"
          onClick={onReset}
        >
          Reset Statistics
        </button>
      </div>
    </div>
  );
}
