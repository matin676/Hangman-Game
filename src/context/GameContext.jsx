import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { STORAGE_KEYS } from "../constants";

const defaultStats = {
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  bestStreak: 0,
  coins: 100,
  categoryStats: {
    superhero: { played: 0, won: 0 },
    animal: { played: 0, won: 0 },
    movie: { played: 0, won: 0 },
    custom: { played: 0, won: 0 },
  },
};

const GameContext = createContext(null);

function normalizeStatsCategory(category) {
  if (!category) return "custom";
  if (category.startsWith("custom-")) return "custom";
  if (
    category === "superhero" ||
    category === "animal" ||
    category === "movie"
  ) {
    return category;
  }
  return "custom";
}

export function GameProvider({ children }) {
  const [stats, setStats] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STATS);
      if (!saved) return defaultStats;
      const parsed = JSON.parse(saved);
      return {
        ...defaultStats,
        ...parsed,
        categoryStats: {
          ...defaultStats.categoryStats,
          ...(parsed.categoryStats || {}),
        },
      };
    } catch {
      return defaultStats;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
    } catch {
      // Ignore storage quota errors
    }
  }, [stats]);

  const recordGame = useCallback((category, won, reward = 0) => {
    const bucket = normalizeStatsCategory(category);
    setStats((prev) => {
      const newStreak = won ? prev.currentStreak + 1 : 0;
      const newBestStreak = Math.max(prev.bestStreak, newStreak);
      const prevCat = prev.categoryStats[bucket] || { played: 0, won: 0 };

      return {
        ...prev,
        gamesPlayed: prev.gamesPlayed + 1,
        gamesWon: won ? prev.gamesWon + 1 : prev.gamesWon,
        currentStreak: newStreak,
        bestStreak: newBestStreak,
        coins: prev.coins + (won ? reward : 0),
        categoryStats: {
          ...prev.categoryStats,
          [bucket]: {
            played: prevCat.played + 1,
            won: won ? prevCat.won + 1 : prevCat.won,
          },
        },
      };
    });
  }, []);

  const earnCoins = useCallback((amount) => {
    setStats((prev) => ({ ...prev, coins: prev.coins + amount }));
  }, []);

  const spendCoins = useCallback((amount) => {
    let success = false;
    setStats((prev) => {
      if (prev.coins >= amount) {
        success = true;
        return { ...prev, coins: prev.coins - amount };
      }
      return prev;
    });
    return success;
  }, []);

  const resetStats = useCallback(() => {
    setStats(defaultStats);
  }, []);

  const winRate =
    stats.gamesPlayed > 0
      ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100)
      : 0;

  const value = useMemo(
    () => ({
      stats,
      winRate,
      recordGame,
      earnCoins,
      spendCoins,
      resetStats,
    }),
    [stats, winRate, recordGame, earnCoins, spendCoins, resetStats]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGameStats() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGameStats must be used within a GameProvider");
  }
  return context;
}
