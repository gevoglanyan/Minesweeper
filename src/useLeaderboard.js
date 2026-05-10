import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'sweepMiner-leaderboard-v1';
const MAX_ENTRIES = 10;

function loadScores() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { beginner: [], intermediate: [], expert: [] };
  } catch {
    return { beginner: [], intermediate: [], expert: [] };
  }
}

function saveScores(scores) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(scores)); } catch {}
}

export function useLeaderboard() {
  const [scores, setScores] = useState(loadScores);

  const addScore = useCallback((difficulty, time, name) => {
    setScores(prev => {
      const entry = { name: name || 'Anonymous', time, date: new Date().toLocaleDateString() };
      const list = [...(prev[difficulty] || []), entry]
        .sort((a, b) => a.time - b.time)
        .slice(0, MAX_ENTRIES);
      const next = { ...prev, [difficulty]: list };
      saveScores(next);
      return next;
    });
  }, []);

  const clearScores = useCallback((difficulty) => {
    setScores(prev => {
      const next = difficulty
        ? { ...prev, [difficulty]: [] }
        : { beginner: [], intermediate: [], expert: [] };
      saveScores(next);
      return next;
    });
  }, []);

  const getRank = useCallback((difficulty, time) => {
    const list = scores[difficulty] || [];
    if (list.length < MAX_ENTRIES || time < list[list.length - 1].time) {
      const sorted = [...list, { time }].sort((a, b) => a.time - b.time);
      return sorted.findIndex(e => e.time === time) + 1;
    }
    return null;
  }, [scores]);

  return { scores, addScore, clearScores, getRank };
}