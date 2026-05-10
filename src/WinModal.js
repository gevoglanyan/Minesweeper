import React, { useState } from 'react';

function formatTime(t) {
  const m = String(Math.floor(t / 60)).padStart(2, '0');
  const s = String(t % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export default function WinModal({ time, rank, difficulty, onSubmit, onSkip }) {
  const [name, setName] = useState('');

  const handleSubmit = () => {
    onSubmit(name.trim() || 'Anonymous');
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-emoji"></div>
        <h2 className="modal-title">You Won!</h2>
        <p className="modal-time">{formatTime(time)}</p>
        {rank ? (
          <p className="modal-rank">You Placed <strong>#{rank}</strong> on the {difficulty} Leaderboard!</p>
        ) : (
          <p className="modal-rank">Great Game!</p>
        )}
        <input
          className="modal-input"
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          maxLength={20}
          autoFocus
        />
        <div className="modal-actions">
          <button className="modal-btn-primary" onClick={handleSubmit}>Save Score</button>
          <button className="modal-btn-secondary" onClick={onSkip}>Skip</button>
        </div>
      </div>
    </div>
  );
}