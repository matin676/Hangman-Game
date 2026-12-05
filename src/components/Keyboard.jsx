import React, { memo, useCallback } from "react";
import "../css/keyboard.css";

const QWERTY_ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

const KeyButton = memo(function KeyButton({
  letter,
  status,
  isDisabled,
  isPressed,
  onSelect,
}) {
  const handlePress = useCallback(() => {
    if (!isDisabled) {
      onSelect(letter);
    }
  }, [isDisabled, letter, onSelect]);

  return (
    <button
      type="button"
      className={`key key-${status} ${isPressed ? "key-pressed" : ""}`}
      onClick={handlePress}
      disabled={isDisabled}
      aria-label={`Letter ${letter.toUpperCase()}${
        status === "correct"
          ? ", correct"
          : status === "incorrect"
          ? ", incorrect"
          : status === "eliminated"
          ? ", eliminated"
          : ""
      }`}
    >
      <span className="key-letter">{letter.toUpperCase()}</span>
    </button>
  );
});

function Keyboard({
  selectedLetters,
  eliminatedLetters = [],
  correctWord = "",
  gameOver,
  activeKey,
  onLetterClick,
}) {
  const normalizedWord = correctWord.toLowerCase();

  return (
    <div className="keyboard" role="group" aria-label="On-screen keyboard">
      {QWERTY_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className="keyboard-row">
          {row.map((letter) => {
            const isSelected = selectedLetters.includes(letter);
            const isEliminated = eliminatedLetters.includes(letter);
            const status = isEliminated
              ? "eliminated"
              : !isSelected
              ? "default"
              : normalizedWord.includes(letter)
              ? "correct"
              : "incorrect";

            const isDisabled = isSelected || isEliminated || gameOver;

            return (
              <KeyButton
                key={letter}
                letter={letter}
                status={status}
                isDisabled={isDisabled}
                isPressed={activeKey === letter}
                onSelect={onLetterClick}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default memo(Keyboard);
