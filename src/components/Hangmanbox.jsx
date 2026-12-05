import React, { memo } from "react";

/**
 * Custom smooth-stroked SVG gallows & character stage.
 * Maps progressive wrong guesses cleanly across Easy (8), Medium (6), and Hard (4).
 */
function Hangmanbox({
  incorrectGuesses = 0,
  maxGuesses = 6,
  isLost = false,
  isWon = false,
}) {
  // Normalize steps onto 8 progressive visual parts
  const stepMap =
    maxGuesses <= 4
      ? {
          rope: incorrectGuesses >= 1,
          head: incorrectGuesses >= 1,
          torso: incorrectGuesses >= 2,
          leftArm: incorrectGuesses >= 3,
          rightArm: incorrectGuesses >= 3,
          leftLeg: incorrectGuesses >= 4,
          rightLeg: incorrectGuesses >= 4,
          face: incorrectGuesses >= 4,
        }
      : maxGuesses >= 8
      ? {
          rope: incorrectGuesses >= 1,
          head: incorrectGuesses >= 2,
          torso: incorrectGuesses >= 3,
          leftArm: incorrectGuesses >= 4,
          rightArm: incorrectGuesses >= 5,
          leftLeg: incorrectGuesses >= 6,
          rightLeg: incorrectGuesses >= 7,
          face: incorrectGuesses >= 8,
        }
      : {
          rope: incorrectGuesses >= 1,
          head: incorrectGuesses >= 1,
          torso: incorrectGuesses >= 2,
          leftArm: incorrectGuesses >= 3,
          rightArm: incorrectGuesses >= 4,
          leftLeg: incorrectGuesses >= 5,
          rightLeg: incorrectGuesses >= 6,
          face: incorrectGuesses >= 6,
        };

  return (
    <div
      className={`hangman-stage ${isLost ? "stage-lost" : ""} ${
        isWon ? "stage-won" : ""
      }`}
      aria-label={`Hangman figure: ${incorrectGuesses} of ${maxGuesses} wrong guesses`}
    >
      <svg
        viewBox="0 0 220 200"
        className="hangman-svg"
        role="img"
        aria-hidden="true"
      >
        {/* Tactile Gallows Structure */}
        <g className="gallows-frame">
          <line x1="24" y1="184" x2="112" y2="184" />
          <line x1="56" y1="184" x2="56" y2="22" />
          <line x1="56" y1="22" x2="144" y2="22" />
          <line x1="56" y1="52" x2="86" y2="22" />
        </g>

        {/* Rope */}
        <line
          x1="144"
          y1="22"
          x2="144"
          y2="46"
          className={`figure-stroke stroke-rope ${
            stepMap.rope ? "visible" : ""
          }`}
        />

        {/* Head */}
        <circle
          cx="144"
          cy="64"
          r="18"
          className={`figure-stroke stroke-head ${
            stepMap.head ? "visible" : ""
          }`}
        />

        {/* Torso */}
        <line
          x1="144"
          y1="82"
          x2="144"
          y2="130"
          className={`figure-stroke stroke-torso ${
            stepMap.torso ? "visible" : ""
          }`}
        />

        {/* Left Arm */}
        <line
          x1="144"
          y1="94"
          x2="118"
          y2="116"
          className={`figure-stroke stroke-limb ${
            stepMap.leftArm ? "visible" : ""
          }`}
        />

        {/* Right Arm */}
        <line
          x1="144"
          y1="94"
          x2="170"
          y2="116"
          className={`figure-stroke stroke-limb ${
            stepMap.rightArm ? "visible" : ""
          }`}
        />

        {/* Left Leg */}
        <line
          x1="144"
          y1="130"
          x2="122"
          y2="164"
          className={`figure-stroke stroke-limb ${
            stepMap.leftLeg ? "visible" : ""
          }`}
        />

        {/* Right Leg */}
        <line
          x1="144"
          y1="130"
          x2="166"
          y2="164"
          className={`figure-stroke stroke-limb ${
            stepMap.rightLeg ? "visible" : ""
          }`}
        />

        {/* Final Expression on Loss */}
        {(stepMap.face || isLost) && (
          <g className="figure-face">
            <line x1="136" y1="59" x2="140" y2="63" />
            <line x1="140" y1="59" x2="136" y2="63" />
            <line x1="148" y1="59" x2="152" y2="63" />
            <line x1="152" y1="59" x2="148" y2="63" />
            <path d="M 138 73 Q 144 68 150 73" />
          </g>
        )}
      </svg>
    </div>
  );
}

export default memo(Hangmanbox);
