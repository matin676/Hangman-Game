import React, { useState, useRef, useEffect } from "react";
import { GAME_CONFIG } from "../constants";
import "../css/stats.css";

const PRESET_REALMS = [
  "Space Exploration",
  "Culinary Arts",
  "World Capitals",
  "Classic Mythology",
];

const VALID_REALM_PATTERN = /^[a-zA-Z0-9\s\-&']+$/;

export default function CustomRealmModal({ onClose, onStartRealm }) {
  const [realm, setRealm] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submitRealm = (value) => {
    const cleaned = value.replace(/\s+/g, " ").trim();
    if (!cleaned) {
      setError("Enter a topic or pick a preset below.");
      return;
    }
    if (cleaned.length > GAME_CONFIG.MAX_CUSTOM_REALM_LENGTH) {
      setError(
        `Keep the realm name under ${GAME_CONFIG.MAX_CUSTOM_REALM_LENGTH} characters.`
      );
      return;
    }
    if (!VALID_REALM_PATTERN.test(cleaned)) {
      setError(
        "Use only letters, numbers, spaces, hyphens, apostrophes, or &."
      );
      return;
    }
    onStartRealm(cleaned);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitRealm(realm);
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-realm-title"
    >
      <div
        className="modal-sheet custom-realm-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close custom realm creator"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="18" height="18" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <h2 id="custom-realm-title" className="modal-title">
          Custom AI Realm
        </h2>
        <p className="modal-subtitle">
          Name any topic and our server AI will craft puzzles around it.
        </p>

        <form onSubmit={handleSubmit} className="custom-realm-form">
          <div className="input-group">
            <label htmlFor="custom-realm-input" className="sr-only">
              Custom realm topic
            </label>
            <input
              ref={inputRef}
              id="custom-realm-input"
              type="text"
              className="realm-input"
              placeholder="e.g. Ancient Egypt, Jazz Music..."
              maxLength={GAME_CONFIG.MAX_CUSTOM_REALM_LENGTH}
              value={realm}
              onChange={(e) => {
                setRealm(e.target.value);
                if (error) setError("");
              }}
            />
            <span className="char-counter">
              {realm.length}/{GAME_CONFIG.MAX_CUSTOM_REALM_LENGTH}
            </span>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="preset-chips">
            {PRESET_REALMS.map((preset) => (
              <button
                key={preset}
                type="button"
                className="preset-chip"
                onClick={() => submitRealm(preset)}
              >
                {preset}
              </button>
            ))}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
            Start Custom Game
          </button>
        </form>
      </div>
    </div>
  );
}
