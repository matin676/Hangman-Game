import React, { memo } from "react";

function GuessesText({ incorrectGuesses, maxGuesses = 6 }) {
  const remaining = Math.max(0, maxGuesses - incorrectGuesses);
  const isDanger = remaining <= 2;
  const isWarning = !isDanger && remaining <= Math.ceil(maxGuesses / 2);

  return (
    <div
      className={`lives-meter ${isDanger ? "is-danger" : ""} ${
        isWarning ? "is-warning" : ""
      }`}
      aria-label={`${remaining} of ${maxGuesses} attempts remaining`}
    >
      <div className="lives-pips" aria-hidden="true">
        {Array.from({ length: maxGuesses }, (_, i) => {
          const isLost = i < incorrectGuesses;
          return (
            <span
              key={i}
              className={`life-pip ${isLost ? "pip-lost" : "pip-active"}`}
            />
          );
        })}
      </div>
      <span className="lives-count">
        {remaining} {remaining === 1 ? "life" : "lives"} left
      </span>
    </div>
  );
}

export default memo(GuessesText);
