import React, { Suspense, lazy, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSound } from "../hooks/useSound";
import { CATEGORY_META, DIFFICULTIES, STORAGE_KEYS } from "../constants";
import Header from "./Header";
import "../css/menu.css";

const CustomRealmModal = lazy(() => import("./CustomRealmModal"));
const StatsModal = lazy(() => import("./Stats"));
const HowToPlayModal = lazy(() => import("./HowToPlayModal"));

import { useGameStats } from "../hooks/useGameStats";

export default function Menu() {
  const { playSound } = useSound();
  const navigate = useNavigate();
  const { stats, winRate, resetStats } = useGameStats();

  const [difficulty, setDifficultyState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.DIFFICULTY);
      return saved || DIFFICULTIES.MEDIUM.id;
    } catch {
      return DIFFICULTIES.MEDIUM.id;
    }
  });

  const [showCustomModal, setShowCustomModal] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showHowTo, setShowHowTo] = useState(false);

  const handleDifficultyChange = (id) => {
    setDifficultyState(id);
    playSound("click");
    try {
      localStorage.setItem(STORAGE_KEYS.DIFFICULTY, id);
    } catch {
      // Ignore storage errors
    }
  };

  const handleStartCustomRealm = (realmName) => {
    setShowCustomModal(false);
    playSound("click");
    navigate(`/main/custom-${encodeURIComponent(realmName)}`);
  };

  return (
    <div className="menu-page">
      <Header
        onStatsClick={() => setShowStats(true)}
        onHowToPlayClick={() => setShowHowTo(true)}
      />

      <main className="menu-main">
        <section className="menu-section" aria-labelledby="difficulty-heading">
          <div className="section-header">
            <h1 id="difficulty-heading" className="menu-heading">
              Choose Your Challenge
            </h1>
            <p className="menu-subheading">
              Select attempt count, then pick a puzzle realm.
            </p>
          </div>

          <div className="difficulty-segmented" role="radiogroup" aria-label="Difficulty level">
            {Object.values(DIFFICULTIES).map((d) => {
              const active = difficulty === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`diff-option ${active ? "is-active" : ""}`}
                  onClick={() => handleDifficultyChange(d.id)}
                >
                  <span className="diff-name">{d.label}</span>
                  <span className="diff-meta">
                    {d.guesses} lives · {d.multiplier}x
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="menu-section" aria-labelledby="realms-heading">
          <h2 id="realms-heading" className="section-label">
            Select a Realm
          </h2>

          <div className="realms-grid">
            {Object.values(CATEGORY_META).map((cat) => (
              <Link
                key={cat.id}
                to={`/main/${cat.id}`}
                className="realm-card"
                onClick={() => playSound("click")}
              >
                <span className="realm-badge">{cat.badge}</span>
                <h3 className="realm-title">{cat.name}</h3>
                <p className="realm-desc">{cat.description}</p>
                <span className="realm-arrow" aria-hidden="true">
                  Play →
                </span>
              </Link>
            ))}

            <button
              type="button"
              className="realm-card realm-card-custom"
              onClick={() => {
                playSound("click");
                setShowCustomModal(true);
              }}
            >
              <span className="realm-badge">AI TOPIC</span>
              <h3 className="realm-title">Custom Realm</h3>
              <p className="realm-desc">
                Any theme up to 50 chars, crafted on demand
              </p>
              <span className="realm-arrow" aria-hidden="true">
                Create +
              </span>
            </button>
          </div>
        </section>
      </main>

      {showCustomModal && (
        <Suspense fallback={null}>
          <CustomRealmModal
            onClose={() => setShowCustomModal(false)}
            onStartRealm={handleStartCustomRealm}
          />
        </Suspense>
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
    </div>
  );
}
