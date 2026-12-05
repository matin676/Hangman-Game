import React, { Suspense, lazy, useState } from "react";
import { Link } from "react-router-dom";
import { useSound } from "../hooks/useSound";
import { useTheme } from "../hooks/useTheme";
import "../css/startPage.css";

const HowToPlayModal = lazy(() => import("./HowToPlayModal"));

const HERO_TILES = ["H", "A", "N", "G", "M", "A", "N"];

export default function StartPage() {
  const { playSound, soundEnabled, toggleSound } = useSound();
  const { isDark, toggleTheme } = useTheme();
  const [showHowTo, setShowHowTo] = useState(false);

  return (
    <div className="start-page">
      <div className="start-topbar">
        <span className="edition-tag">AI Word Edition</span>
        <div className="start-topbar-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setShowHowTo(true)}
            aria-label="How to play"
            title="How to play"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <path d="M12 17h.01" />
            </svg>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleSound}
            aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
            aria-pressed={soundEnabled}
            title={soundEnabled ? "Sound On" : "Sound Muted"}
          >
            {soundEnabled ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <main className="start-main">
        <div className="hero-tiles" aria-label="Hangman">
          {HERO_TILES.map((letter, idx) => (
            <span
              key={idx}
              className={`hero-tile ${idx === 0 || idx === 4 ? "is-accent" : ""}`}
              style={{ "--idx": idx }}
            >
              {letter}
            </span>
          ))}
        </div>

        <h1 className="start-headline">
          Crisp word deduction, crafted fresh every round.
        </h1>
        <p className="start-subcopy">
          Pick a curated realm or invent your own topic. Solve with smart clues,
          track your streaks, and play offline anytime.
        </p>

        <div className="start-cta-group">
          <Link
            to="/menu"
            className="btn btn-primary start-play-btn"
            onClick={() => playSound("click")}
          >
            <span>Play Now</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" width="18" height="18" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>

          <Link
            to="/main/superhero"
            className="btn btn-secondary"
            onClick={() => playSound("click")}
          >
            Quick Round
          </Link>
        </div>

        <div className="start-pillars">
          <div className="pillar-item">
            <span className="pillar-title">Curated &amp; Custom Realms</span>
            <span className="pillar-desc">Heroes, Animals, Cinema, or any topic</span>
          </div>
          <div className="pillar-item">
            <span className="pillar-title">Keyboard First</span>
            <span className="pillar-desc">Full A–Z, ? hint, and Enter flow</span>
          </div>
          <div className="pillar-item">
            <span className="pillar-title">Offline Ready</span>
            <span className="pillar-desc">Built-in puzzle library always available</span>
          </div>
        </div>
      </main>

      <footer className="start-footer">
        <p>Tactile Editorial Arcade · Zero ads, local progress</p>
      </footer>

      {showHowTo && (
        <Suspense fallback={null}>
          <HowToPlayModal onClose={() => setShowHowTo(false)} />
        </Suspense>
      )}
    </div>
  );
}
