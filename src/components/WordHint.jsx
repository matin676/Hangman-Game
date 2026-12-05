import React, { memo } from "react";

const LetterTile = memo(function LetterTile({
  letter,
  isRevealed,
  isMissed,
  compact,
}) {
  const stateClass = isMissed
    ? "tile-missed"
    : isRevealed
    ? "tile-revealed"
    : "tile-empty";

  return (
    <div
      className={`letter-tile ${stateClass} ${compact ? "tile-compact" : ""}`}
      aria-label={isRevealed || isMissed ? letter.toUpperCase() : "blank"}
    >
      <span className="tile-char">
        {isRevealed || isMissed ? letter.toUpperCase() : ""}
      </span>
    </div>
  );
});

function WordHint({
  word,
  selectedLetters,
  revealAllOnLoss,
  hint,
  hintOpen,
  onToggleHint,
  hintLoading,
  shakeKey,
}) {
  const letters = (word || "").split("");
  const compact = letters.length > 9;

  return (
    <div className="word-section">
      <div
        key={shakeKey}
        className={`word-tiles ${shakeKey > 0 ? "word-shake" : ""}`}
        role="group"
        aria-label="Secret word slots"
      >
        {letters.map((char, index) => {
          const lower = char.toLowerCase();
          const isSpace = char === " ";
          if (isSpace) {
            return <div key={index} className="tile-spacer" />;
          }
          const isRevealed = selectedLetters.includes(lower);
          const isMissed = !isRevealed && revealAllOnLoss;
          return (
            <LetterTile
              key={`${index}-${lower}`}
              letter={char}
              isRevealed={isRevealed}
              isMissed={isMissed}
              compact={compact}
            />
          );
        })}
      </div>

      {/* Collapsible Smart Hint Pill */}
      <div className="hint-pill-wrapper">
        <button
          type="button"
          className={`hint-pill-toggle ${hintOpen ? "is-open" : ""}`}
          onClick={onToggleHint}
          aria-expanded={hintOpen}
          aria-controls="smart-hint-body"
          aria-label={hintOpen ? "Hide hint" : "Show hint (press ? or /)"}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <path d="M12 17h.01" />
          </svg>
          <span>{hintOpen ? "Hide Hint" : "Show Hint"}</span>
          <kbd className="shortcut-kbd">?</kbd>
        </button>

        {hintOpen && (
          <div id="smart-hint-body" className="hint-pill-content">
            <p>{hintLoading ? "Fetching clue..." : hint}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(WordHint);
