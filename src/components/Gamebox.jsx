import React, {
  Suspense,
  lazy,
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import useSWR from "swr";

import { getWordWithHint } from "../api/randomWord";
import { useGameStats } from "../hooks/useGameStats";
import { useSound } from "../hooks/useSound";
import Hangmanbox from "./Hangmanbox";
import Gamemodal from "./Gamemodal";
import Keyboard from "./Keyboard";
import GuessesText from "./GuessesText";
import WordHint from "./WordHint";
import Header from "./Header";

import {
  GAME_CONFIG,
  DIFFICULTIES,
  STORAGE_KEYS,
  POWER_UPS,
} from "../constants";
import "../css/mainGame.css";

const StatsModal = lazy(() => import("./Stats"));
const HowToPlayModal = lazy(() => import("./HowToPlayModal"));
const CustomRealmModal = lazy(() => import("./CustomRealmModal"));

export default function Gamebox({ category }) {
  const navigate = useNavigate();
  const { stats, winRate, recordGame, resetStats, spendCoins } = useGameStats();
  const { playSound } = useSound();

  const difficultyConfig = useMemo(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DIFFICULTY);
      return DIFFICULTIES[saved?.toUpperCase()] || DIFFICULTIES.MEDIUM;
    } catch {
      return DIFFICULTIES.MEDIUM;
    }
  }, []);

  const maxGuesses = difficultyConfig.guesses;

  const [selectedLetters, setSelectedLetters] = useState([]);
  const [eliminatedLetters, setEliminatedLetters] = useState([]);
  const [incorrectGuesses, setIncorrectGuesses] = useState(0);
  const [roundResolved, setRoundResolved] = useState(false);
  const [revealAllOnLoss, setRevealAllOnLoss] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [hasRecordedGame, setHasRecordedGame] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [hintOpen, setHintOpen] = useState(Boolean(difficultyConfig.autoHint));
  const [shakeKey, setShakeKey] = useState(0);
  const [activeKey, setActiveKey] = useState("");
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  const [showStats, setShowStats] = useState(false);
  const [showHowTo, setShowHowTo] = useState(false);
  const [showCustomRealm, setShowCustomRealm] = useState(false);

  const lossTimerRef = useRef(null);
  const keyTimerRef = useRef(null);

  const { data, error, isValidating, mutate } = useSWR(
    category ? ["randomWordWithHint", category] : null,
    ([, cat]) => getWordWithHint(cat, difficultyConfig.id),
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    }
  );

  const randomWord = data?.word || "";
  const randomHint = data?.hint || "";

  // Reset round state cleanly whenever category changes
  useEffect(() => {
    clearTimeout(lossTimerRef.current);
    setSelectedLetters([]);
    setEliminatedLetters([]);
    setIncorrectGuesses(0);
    setRoundResolved(false);
    setRevealAllOnLoss(false);
    setGameOver(false);
    setHasRecordedGame(false);
    setCoinsEarned(0);
    setHintOpen(Boolean(difficultyConfig.autoHint));
    setShakeKey(0);
    setLiveAnnouncement("");
  }, [category, difficultyConfig.autoHint]);

  useEffect(() => {
    return () => {
      clearTimeout(lossTimerRef.current);
      clearTimeout(keyTimerRef.current);
    };
  }, []);

  const normalizedWord = useMemo(
    () => randomWord.replace(/\s/g, "").toLowerCase(),
    [randomWord]
  );

  const playerGuessedCorrectly = useMemo(() => {
    if (!normalizedWord) return false;
    return normalizedWord
      .split("")
      .every((ch) => selectedLetters.includes(ch));
  }, [normalizedWord, selectedLetters]);

  const handlePlayAgain = useCallback(() => {
    clearTimeout(lossTimerRef.current);
    playSound("click");
    setSelectedLetters([]);
    setEliminatedLetters([]);
    setIncorrectGuesses(0);
    setRoundResolved(false);
    setRevealAllOnLoss(false);
    setGameOver(false);
    setHasRecordedGame(false);
    setCoinsEarned(0);
    setHintOpen(Boolean(difficultyConfig.autoHint));
    setShakeKey(0);
    setLiveAnnouncement("Starting a new puzzle.");
    mutate();
  }, [mutate, playSound, difficultyConfig.autoHint]);

  const handleLetterClick = useCallback(
    (clickedLetter) => {
      const letter = clickedLetter.toLowerCase();
      if (
        !normalizedWord ||
        roundResolved ||
        selectedLetters.includes(letter) ||
        eliminatedLetters.includes(letter)
      ) {
        return;
      }

      const nextSelected = [...selectedLetters, letter];
      setSelectedLetters(nextSelected);

      if (normalizedWord.includes(letter)) {
        playSound("correct");
        const solvedNow = normalizedWord
          .split("")
          .every((ch) => nextSelected.includes(ch));

        if (solvedNow) {
          setRoundResolved(true);
          setLiveAnnouncement(`Correct! You solved the word ${randomWord}.`);
          playSound("win");
          lossTimerRef.current = setTimeout(() => {
            setGameOver(true);
          }, 280);
        } else {
          setLiveAnnouncement(
            `Letter ${letter.toUpperCase()} is in the word. ${
              maxGuesses - incorrectGuesses
            } lives remaining.`
          );
        }
      } else {
        const nextIncorrect = incorrectGuesses + 1;
        setIncorrectGuesses(nextIncorrect);
        setShakeKey((k) => k + 1);

        if (nextIncorrect >= maxGuesses) {
          setRoundResolved(true);
          setRevealAllOnLoss(true);
          playSound("lose");
          setLiveAnnouncement(
            `Out of lives. The word was ${randomWord}.`
          );
          lossTimerRef.current = setTimeout(() => {
            setGameOver(true);
          }, 800);
        } else {
          playSound("wrong");
          setLiveAnnouncement(
            `Letter ${letter.toUpperCase()} is not in the word. ${
              maxGuesses - nextIncorrect
            } lives remaining.`
          );
        }
      }
    },
    [
      normalizedWord,
      randomWord,
      roundResolved,
      selectedLetters,
      eliminatedLetters,
      incorrectGuesses,
      maxGuesses,
      playSound,
    ]
  );

  const handleToggleHint = useCallback(() => {
    setHintOpen((prev) => {
      const next = !prev;
      if (next) playSound("hint");
      return next;
    });
  }, [playSound]);

  // Physical keyboard parity: A-Z, ? / for hint, Enter for next word
  useEffect(() => {
    const anySecondaryModal = showStats || showHowTo || showCustomRealm;

    const handleKeyDown = (e) => {
      if (anySecondaryModal || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "Enter" && gameOver) {
        e.preventDefault();
        handlePlayAgain();
        return;
      }

      if ((e.key === "?" || e.key === "/") && !roundResolved && data) {
        e.preventDefault();
        handleToggleHint();
        return;
      }

      const letter = e.key.toLowerCase();
      if (/^[a-z]$/.test(letter) && !roundResolved && data) {
        setActiveKey(letter);
        clearTimeout(keyTimerRef.current);
        keyTimerRef.current = setTimeout(() => setActiveKey(""), 140);
        handleLetterClick(letter);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    showStats,
    showHowTo,
    showCustomRealm,
    gameOver,
    roundResolved,
    data,
    handlePlayAgain,
    handleToggleHint,
    handleLetterClick,
  ]);

  // Record game stats once per resolved round
  useEffect(() => {
    if (roundResolved && !hasRecordedGame && normalizedWord) {
      const won = playerGuessedCorrectly;
      const reward = won
        ? Math.round(GAME_CONFIG.BASE_COIN_REWARD * difficultyConfig.multiplier)
        : 0;
      setCoinsEarned(reward);
      recordGame(category, won, reward);
      setHasRecordedGame(true);
    }
  }, [
    roundResolved,
    hasRecordedGame,
    normalizedWord,
    playerGuessedCorrectly,
    difficultyConfig.multiplier,
    recordGame,
    category,
  ]);

  const handleScan = useCallback(() => {
    if (roundResolved || !normalizedWord) return;
    const unrevealed = normalizedWord
      .split("")
      .filter((ch) => /^[a-z]$/.test(ch) && !selectedLetters.includes(ch));
    if (unrevealed.length === 0) return;

    if (spendCoins(POWER_UPS.SCAN.cost)) {
      const pick = unrevealed[Math.floor(Math.random() * unrevealed.length)];
      handleLetterClick(pick);
    }
  }, [
    roundResolved,
    normalizedWord,
    selectedLetters,
    spendCoins,
    handleLetterClick,
  ]);

  const handleEliminate = useCallback(() => {
    if (roundResolved || !normalizedWord) return;
    const alphabet = "abcdefghijklmnopqrstuvwxyz".split("");
    const candidates = alphabet.filter(
      (ch) =>
        !normalizedWord.includes(ch) &&
        !selectedLetters.includes(ch) &&
        !eliminatedLetters.includes(ch)
    );
    if (candidates.length === 0) return;

    if (spendCoins(POWER_UPS.ELIMINATE.cost)) {
      playSound("click");
      const picks = candidates.sort(() => 0.5 - Math.random()).slice(0, 2);
      setEliminatedLetters((prev) => [...prev, ...picks]);
      setLiveAnnouncement(
        `Removed ${picks.map((p) => p.toUpperCase()).join(" and ")} from keyboard.`
      );
    }
  }, [
    roundResolved,
    normalizedWord,
    selectedLetters,
    eliminatedLetters,
    spendCoins,
    playSound,
  ]);

  const handleStartCustomRealm = useCallback(
    (realmName) => {
      setShowCustomRealm(false);
      navigate(`/main/custom-${encodeURIComponent(realmName)}`);
    },
    [navigate]
  );

  if (error) {
    return (
      <main className="game-error">
        <div className="error-content">
          <h2>Could not load puzzle</h2>
          <p>Check your connection or retry to load from the offline library.</p>
          <div className="error-actions">
            <button
              type="button"
              onClick={handlePlayAgain}
              className="btn btn-primary"
            >
              Try Again
            </button>
            <Link to="/menu" className="btn btn-ghost">
              Back to Menu
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="game-loading" role="status" aria-live="polite">
        <div className="loading-card">
          <div className="loading-spinner" aria-hidden="true" />
          <p>Preparing your puzzle...</p>
        </div>
      </main>
    );
  }

  return (
    <div className="game-arena">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <Header
        category={category}
        incorrectGuesses={incorrectGuesses}
        maxGuesses={maxGuesses}
        onStatsClick={() => setShowStats(true)}
        onHowToPlayClick={() => setShowHowTo(true)}
        onOpenCustomRealm={() => setShowCustomRealm(true)}
      />

      <main className="arena-main">
        <div className="arena-board">
          <div className="stage-column">
            <Hangmanbox
              incorrectGuesses={incorrectGuesses}
              maxGuesses={maxGuesses}
              isLost={revealAllOnLoss}
              isWon={playerGuessedCorrectly}
            />
            <GuessesText
              incorrectGuesses={incorrectGuesses}
              maxGuesses={maxGuesses}
            />
          </div>

          <div className="puzzle-column">
            <WordHint
              word={randomWord}
              selectedLetters={selectedLetters}
              revealAllOnLoss={revealAllOnLoss}
              hint={randomHint}
              hintOpen={hintOpen}
              onToggleHint={handleToggleHint}
              hintLoading={isValidating && !randomHint}
              shakeKey={shakeKey}
            />

            <div className="arena-tools">
              <button
                type="button"
                className="tool-chip"
                onClick={handleScan}
                disabled={
                  roundResolved || (stats.coins || 0) < POWER_UPS.SCAN.cost
                }
                title={POWER_UPS.SCAN.description}
                aria-label={`${POWER_UPS.SCAN.label}, costs ${POWER_UPS.SCAN.cost} tokens`}
              >
                <span>{POWER_UPS.SCAN.label}</span>
                <span className="tool-cost">{POWER_UPS.SCAN.cost}</span>
              </button>

              <button
                type="button"
                className="tool-chip"
                onClick={handleEliminate}
                disabled={
                  roundResolved || (stats.coins || 0) < POWER_UPS.ELIMINATE.cost
                }
                title={POWER_UPS.ELIMINATE.description}
                aria-label={`${POWER_UPS.ELIMINATE.label}, costs ${POWER_UPS.ELIMINATE.cost} tokens`}
              >
                <span>{POWER_UPS.ELIMINATE.label}</span>
                <span className="tool-cost">{POWER_UPS.ELIMINATE.cost}</span>
              </button>

              <button
                type="button"
                className="tool-chip tool-chip-refresh"
                onClick={handlePlayAgain}
                aria-label="Skip to a new word"
                title="New word"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="14" height="14" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                  <path d="M21 3v5h-5" />
                </svg>
                <span>New</span>
              </button>
            </div>
          </div>
        </div>

        <section className="arena-keyboard" aria-label="Letter input">
          <Keyboard
            selectedLetters={selectedLetters}
            eliminatedLetters={eliminatedLetters}
            correctWord={randomWord}
            gameOver={roundResolved}
            activeKey={activeKey}
            onLetterClick={handleLetterClick}
          />
        </section>
      </main>

      {gameOver && (
        <Gamemodal
          correctWord={randomWord}
          hint={randomHint}
          playerGuessedCorrectly={playerGuessedCorrectly}
          streak={stats.currentStreak}
          coinsEarned={coinsEarned}
          onPlayAgain={handlePlayAgain}
          gameOver={gameOver}
        />
      )}

      {showStats && (
        <Suspense fallback={null}>
          <StatsModal
            stats={stats}
            winRate={winRate}
            onClose={() => setShowStats(false)}
            onReset={resetStats}
          />
        </Suspense>
      )}

      {showHowTo && (
        <Suspense fallback={null}>
          <HowToPlayModal onClose={() => setShowHowTo(false)} />
        </Suspense>
      )}

      {showCustomRealm && (
        <Suspense fallback={null}>
          <CustomRealmModal
            onClose={() => setShowCustomRealm(false)}
            onStartRealm={handleStartCustomRealm}
          />
        </Suspense>
      )}
    </div>
  );
}
