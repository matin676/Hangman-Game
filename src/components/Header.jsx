import React, { memo, useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSound } from "../hooks/useSound";
import { useTheme } from "../hooks/useTheme";
import { useGameStats } from "../hooks/useGameStats";
import { CATEGORY_META, formatCategoryLabel } from "../constants";
import "../css/header.css";

function Header({
  category,
  incorrectGuesses,
  maxGuesses,
  onStatsClick,
  onHowToPlayClick,
  onOpenCustomRealm,
}) {
  const { soundEnabled, toggleSound } = useSound();
  const { isDark, toggleTheme } = useTheme();
  const { stats } = useGameStats();
  const [realmMenuOpen, setRealmMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const inGame = typeof category === "string" && category.length > 0;
  const remaining =
    typeof incorrectGuesses === "number" && typeof maxGuesses === "number"
      ? Math.max(0, maxGuesses - incorrectGuesses)
      : null;

  useEffect(() => {
    if (!realmMenuOpen) return;
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setRealmMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [realmMenuOpen]);

  const handleSelectRealm = (catId) => {
    setRealmMenuOpen(false);
    navigate(`/main/${catId}`);
  };

  return (
    <header className="hud-header">
      <div className="hud-pill">
        <div className="hud-left">
          <Link
            to={inGame ? "/menu" : "/"}
            className="icon-btn hud-back-btn"
            aria-label={inGame ? "Back to categories" : "Go to home"}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </Link>

          {inGame ? (
            <div className="realm-dropdown" ref={dropdownRef}>
              <button
                type="button"
                className="realm-trigger"
                onClick={() => setRealmMenuOpen((prev) => !prev)}
                aria-expanded={realmMenuOpen}
                aria-haspopup="menu"
                aria-label={`Current realm: ${formatCategoryLabel(
                  category
                )}. Change realm`}
              >
                <span className="realm-label">
                  {formatCategoryLabel(category)}
                </span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>

              {realmMenuOpen && (
                <div className="realm-menu" role="menu">
                  {Object.values(CATEGORY_META).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      role="menuitem"
                      className={`realm-option ${
                        category === cat.id ? "is-active" : ""
                      }`}
                      onClick={() => handleSelectRealm(cat.id)}
                    >
                      <span>{cat.name}</span>
                      <span className="realm-tag">{cat.badge}</span>
                    </button>
                  ))}
                  {onOpenCustomRealm && (
                    <button
                      type="button"
                      role="menuitem"
                      className="realm-option realm-custom-btn"
                      onClick={() => {
                        setRealmMenuOpen(false);
                        onOpenCustomRealm();
                      }}
                    >
                      <span>+ Custom AI Realm</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <Link to="/" className="hud-brand" aria-label="Hangman Home">
              HANGMAN
            </Link>
          )}
        </div>

        <div className="hud-right">
          <div
            className="hud-badge streak-badge"
            title="Current win streak"
            aria-label={`Current streak: ${stats.currentStreak}`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M13.5 2.5c.3 2.7-1.1 4.6-2.8 6.2-1.2 1.1-2.2 2.4-2.2 4.3 0 1.9 1.5 3.5 3.5 3.5 2.4 0 4-1.8 4-4.2 0-1.4-.5-2.8-1.3-3.9 2.9 1.4 4.8 4.2 4.8 7.6 0 4.4-3.4 8-7.5 8s-7.5-3.6-7.5-8c0-3.7 2-6.5 4.6-9.1 1.6-1.6 3.5-3 4.4-4.4z" />
            </svg>
            <span>{stats.currentStreak}</span>
          </div>

          {remaining !== null && (
            <div
              className={`hud-badge lives-badge ${
                remaining <= 2 ? "is-low" : ""
              }`}
              title="Remaining lives"
              aria-label={`${remaining} of ${maxGuesses} lives left`}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <span>
                {remaining}/{maxGuesses}
              </span>
            </div>
          )}

          {onHowToPlayClick && (
            <button
              type="button"
              className="icon-btn"
              onClick={onHowToPlayClick}
              aria-label="How to play"
              title="How to play"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <path d="M12 17h.01" />
              </svg>
            </button>
          )}

          {onStatsClick && (
            <button
              type="button"
              className="icon-btn"
              onClick={onStatsClick}
              aria-label="View statistics"
              title="Statistics"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 20V10M12 20V4M6 20v-6" />
              </svg>
            </button>
          )}

          <button
            type="button"
            className="icon-btn"
            onClick={toggleSound}
            aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
            aria-pressed={soundEnabled}
            title={soundEnabled ? "Sound On" : "Sound Muted"}
          >
            {soundEnabled ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={
              isDark ? "Switch to Daylight Paper theme" : "Switch to Midnight Arcade theme"
            }
            title={isDark ? "Daylight Paper" : "Midnight Arcade"}
          >
            {isDark ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

export default memo(Header);
