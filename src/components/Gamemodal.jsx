import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "../css/gamemodal.css";

const CONFETTI_PIECES = Array.from({ length: 16 }, (_, i) => i);

export default function Gamemodal({
  correctWord,
  hint,
  playerGuessedCorrectly,
  streak,
  coinsEarned,
  onPlayAgain,
  gameOver,
}) {
  const ctaRef = useRef(null);

  useEffect(() => {
    if (gameOver && ctaRef.current) {
      ctaRef.current.focus();
    }
  }, [gameOver]);

  if (!gameOver) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="round-summary-title"
    >
      <div
        className={`modal-sheet round-summary-sheet ${
          playerGuessedCorrectly ? "is-win" : "is-loss"
        }`}
      >
        {playerGuessedCorrectly && (
          <div className="confetti-burst" aria-hidden="true">
            {CONFETTI_PIECES.map((i) => (
              <span
                key={i}
                className="confetti-piece"
                style={{ "--i": i }}
              />
            ))}
          </div>
        )}

        <div className="summary-badge">
          {playerGuessedCorrectly ? "Solved!" : "Out of Lives"}
        </div>

        <h2 id="round-summary-title" className="summary-title">
          {playerGuessedCorrectly ? "Brilliant Deduction" : "So Close!"}
        </h2>

        <div className="summary-word-box">
          <span className="summary-word-label">The word was</span>
          <span className="summary-word">{correctWord.toUpperCase()}</span>
          {hint && <p className="summary-fact">{hint}</p>}
        </div>

        <div className="summary-metrics">
          <div className="summary-metric">
            <span className="metric-num">{streak}</span>
            <span className="metric-label">Current Streak</span>
          </div>
          {playerGuessedCorrectly && (
            <div className="summary-metric metric-accent">
              <span className="metric-num">+{coinsEarned}</span>
              <span className="metric-label">Tokens Earned</span>
            </div>
          )}
        </div>

        <div className="summary-actions">
          <button
            ref={ctaRef}
            type="button"
            className="btn btn-primary summary-cta"
            onClick={onPlayAgain}
          >
            <span>
              {playerGuessedCorrectly ? "Next Word" : "Try Another"}
            </span>
            <kbd className="cta-kbd">Enter</kbd>
          </button>
          <Link to="/menu" className="btn btn-ghost">
            Change Realm
          </Link>
        </div>
      </div>
    </div>
  );
}
