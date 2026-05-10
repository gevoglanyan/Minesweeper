import React, { useCallback, useState, useEffect } from 'react';
import { UseMinesweeper, GAME_STATE } from './UseMinesweeper';
import Cell from './Cell';
import Leaderboard from './Leaderboard';
import WinModal from './WinModal';
import { UseLeaderboard } from './UseLeaderboard';
import './App.css';

const DIFF_LABELS    = { beginner: 'Beginner', intermediate: 'Intermediate', expert: 'Expert' };
const DIFF_SUBTITLES = { beginner: '9×9 · 10', intermediate: '16×16 · 40', expert: '16×30 · 99' };
const CELL_SIZES = { beginner: 45, intermediate: 24, expert: 24 };

function formatTime(t) {
  const m = String(Math.floor(t / 60)).padStart(2, '0');
  const s = String(t % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function FaceButton({ gameState, onClick }) {
  const face =
    gameState === GAME_STATE.WON  ? '😎' :
    gameState === GAME_STATE.LOST ? '😵' : '🙂';
  return (
    <button className="face-btn" onClick={onClick} title="New Game">
      {face}
    </button>
  );
}

export default function App() {
  const {
    board, gameState, difficulty, cols,
    mines, flagCount, time, hitCell,
    reveal, flag, chord,
    resetGame, changeDifficulty, togglePause, paused,
  } = UseMinesweeper();

  const { scores, addScore, clearScores, getRank } = UseLeaderboard();
  const [showModal, setShowModal] = useState(false);
  const [modalRank, setModalRank] = useState(null);
  const [highlightEntry, setHighlightEntry] = useState(null);
  const [prevGameState, setPrevGameState] = useState(gameState);
  const [devMode, setDevMode] = useState(false);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.shiftKey && e.key === 'D') setDevMode(prev => !prev);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    if (prevGameState !== GAME_STATE.WON && gameState === GAME_STATE.WON) {
      const rank = getRank(difficulty, time);
      setModalRank(rank);
      setShowModal(true);
    }
    setPrevGameState(gameState);
  }, [gameState]);

  const handleSubmitScore = useCallback((name) => {
    addScore(difficulty, time, name);
    setHighlightEntry({ difficulty, time, name });
    setShowModal(false);
  }, [difficulty, time, addScore]);

  const handleSkip = useCallback(() => { setShowModal(false); setHighlightEntry(null); }, []);

  const handleReset = useCallback(() => { setShowModal(false); setHighlightEntry(null); resetGame(); }, [resetGame]);
  const handleDiff = useCallback((d) => {
    setShowModal(false); setHighlightEntry(null);
    if (d !== difficulty) changeDifficulty(d); else resetGame();
  }, [difficulty, changeDifficulty, resetGame]);

  const minesLeft = mines - flagCount;
  const mineClass = minesLeft <= 0 ? 'hud-value safe' : minesLeft <= 3 ? 'hud-value danger' : 'hud-value';
  const cellSize = CELL_SIZES[difficulty];
  const GAP = 3;
  const boardPx = cols * cellSize + (cols - 1) * GAP;
  const colWidth = boardPx + 32;

  return (
    <div className="app">
      {showModal && (
        <WinModal time={time} rank={modalRank} difficulty={difficulty}
          onSubmit={handleSubmitScore} onSkip={handleSkip} />
      )}

      <div className="game-container">
        <header className="game-header">
          <div className="title-row"><h1 className="title">Sweep Miner</h1></div>
          <div className="title-sub">Aura Master</div>
        </header>

        <br />

        <div className="game-col" style={{ width: colWidth }}>

          <div className="diff-row">
            {Object.keys(DIFF_LABELS).map(d => (
              <button key={d} className={`diff-btn${difficulty === d ? ' active' : ''}`} onClick={() => handleDiff(d)}>
                <span className="diff-label">{DIFF_LABELS[d]}</span>
                <span className="diff-sub">{DIFF_SUBTITLES[d]} Mines</span>
              </button>
            ))}
          </div>

          <br />

          <div className="hud">
            <div className="hud-block">
              <span className="hud-label">Mines Left</span>
              <span className={mineClass}>{String(Math.max(0, minesLeft)).padStart(3, '0')}</span>
            </div>
            <FaceButton gameState={gameState} onClick={handleReset} />
            <div className="hud-block">
              <span className="hud-label">Time</span>
              <div className="hud-time-row">
                <span className="hud-value">{formatTime(time)}</span>
                {gameState === GAME_STATE.PLAYING && (
                  <button className="pause-btn" onClick={togglePause} title={paused ? 'Resume' : 'Pause'}>
                    {paused ? '▶' : '⏸'}
                  </button>
                )}
              </div>
            </div>
          </div>

          <br />

          <div className={`status-bar${gameState === GAME_STATE.WON ? ' won' : gameState === GAME_STATE.LOST ? ' lost' : ''}`}>
            {gameState === GAME_STATE.WON  && 'Field Cleared — You Won!'}
            {gameState === GAME_STATE.LOST && 'Mine Detonated — Game Over'}
            {(gameState === GAME_STATE.IDLE || gameState === GAME_STATE.PLAYING) &&
              'Left Click to Reveal · Right Click to Flag · Double Right Click to Question'}
          </div>

          <br />

          {devMode && (
            <div className="dev-banner">💣 Dev Mode — Mines Visible (Shift + D)</div>
          )}
          
          <div className="board-container">
            <div className="board-wrapper">
              <div className="board" style={{ gridTemplateColumns: `repeat(${cols}, ${cellSize}px)` }}>
                {board.flat().map(cell => (
                  <Cell key={`${cell.row}-${cell.col}`} cell={cell} gameState={gameState}
                    hitCell={hitCell} onReveal={reveal} onFlag={flag} onChord={chord}
                    cellSize={cellSize} devMode={devMode} />
                ))}
              </div>
            </div>
            {paused && (
              <div className="board-pause-overlay">
                <span className="board-pause-icon">⏸</span>
                <span className="board-pause-text">Paused</span>
              </div>
            )}
          </div>

          <br />

          <Leaderboard scores={scores} onClear={clearScores} highlightEntry={highlightEntry} />

        </div>
      </div>
    </div>
  );
}