import React, { useState } from 'react';

function formatTime(t) {
  const m = String(Math.floor(t / 60)).padStart(2, '0');
  const s = String(t % 60).padStart(2, '0');
  return `${m}:${s}`;
}

const MEDAL = ['🥇', '🥈', '🥉'];
const TABS = ['beginner', 'intermediate', 'expert'];
const TAB_LABELS = { beginner: 'Beginner', intermediate: 'Intermediate', expert: 'Expert' };

export default function Leaderboard({ scores, onClear, highlightEntry }) {
  const [tab, setTab] = useState('beginner');
  const list = scores[tab] || [];

  return (
    <div className="lb-panel">
      <div className="lb-header">
        <span className="lb-title">Leaderboard</span>
        <button className="lb-clear" onClick={() => onClear(tab)} title="Clear this difficulty">
          Clear
        </button>
      </div>

      <div className="lb-tabs">
        {TABS.map(d => (
          <button
            key={d}
            className={`lb-tab${tab === d ? ' active' : ''}`}
            onClick={() => setTab(d)}
          >
            {TAB_LABELS[d]}
          </button>
        ))}
      </div>

      <div className="lb-list">
        {list.length === 0 ? (
          <div className="lb-empty">No Scores — Win a Game!</div>
        ) : (
          list.map((entry, i) => {
            const isNew = highlightEntry &&
              highlightEntry.difficulty === tab &&
              highlightEntry.name === entry.name &&
              highlightEntry.time === entry.time;
            return (
              <div key={i} className={`lb-row${isNew ? ' lb-row-new' : ''}`}>
                <span className="lb-rank">
                  {i < 3 ? MEDAL[i] : <span className="lb-rank-num">{i + 1}</span>}
                </span>
                <span className="lb-name">{entry.name}</span>
                <span className="lb-date">{entry.date}</span>
                <span className="lb-time">{formatTime(entry.time)}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}