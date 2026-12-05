import React from "react";
import "../css/stats.css";

export default function HowToPlayModal({ onClose }) {
  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="howto-title"
    >
      <div className="modal-sheet howto-sheet" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close how to play"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="18" height="18" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <h2 id="howto-title" className="modal-title">
          How to Play
        </h2>
        <p className="modal-subtitle">
          Deduce the hidden word letter by letter before the figure is complete.
        </p>

        <ul className="howto-list">
          <li>
            <strong>Guess Letters:</strong> Tap keys on screen or type{" "}
            <kbd>A</kbd>–<kbd>Z</kbd> on your keyboard.
          </li>
          <li>
            <strong>Smart Hint:</strong> Toggle the clue pill anytime by clicking{" "}
            <em>Show Hint</em> or pressing <kbd>?</kbd> / <kbd>/</kbd>.
          </li>
          <li>
            <strong>Power-ups:</strong> Spend earned tokens on{" "}
            <em>Reveal Letter</em> or <em>Trim Keys</em> during tough puzzles.
          </li>
          <li>
            <strong>Quick Next Round:</strong> After a round ends, press{" "}
            <kbd>Enter</kbd> to jump straight into the next word.
          </li>
        </ul>

        <button
          type="button"
          className="btn btn-primary"
          style={{ width: "100%", marginTop: "8px" }}
          onClick={onClose}
        >
          Got It
        </button>
      </div>
    </div>
  );
}
