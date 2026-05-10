import React, { useCallback, useRef } from 'react';
import { CELL_STATE, GAME_STATE } from './UseMinesweeper';

export default function Cell({ cell, gameState, hitCell, onReveal, onFlag, onChord, cellSize, devMode }) {
  const { row, col, mine, adjacent, state } = cell;
  const isHit = hitCell && hitCell.r === row && hitCell.c === col;
  const gameOver = gameState === GAME_STATE.WON || gameState === GAME_STATE.LOST;
  const longPressTimer = useRef(null);
  const didLongPress = useRef(false);

  const handleClick = useCallback((e) => {
    e.preventDefault();
    if (didLongPress.current) { didLongPress.current = false; return; }
    if (gameOver) return;
    if (state === CELL_STATE.REVEALED) { onChord(row, col); return; }
    if (state === CELL_STATE.FLAGGED || state === CELL_STATE.QUESTION) return;
    onReveal(row, col);
  }, [gameOver, state, row, col, onReveal, onChord]);

  const handleRightClick = useCallback((e) => {
    e.preventDefault();
    if (gameOver || state === CELL_STATE.REVEALED) return;
    onFlag(row, col);
  }, [gameOver, state, row, col, onFlag]);

  const handleTouchStart = useCallback((e) => {
    didLongPress.current = false;
    longPressTimer.current = setTimeout(() => {
      didLongPress.current = true;
      if (!gameOver && state !== CELL_STATE.REVEALED) onFlag(row, col);
    }, 400);
  }, [gameOver, state, row, col, onFlag]);

  const handleTouchEnd = useCallback(() => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
  }, []);

  const sz = cellSize || 30;
  const fontSize = Math.max(9, Math.round(sz * 0.46));
  const emojiSize = Math.max(10, Math.round(sz * 0.52));

  let content = null;
  let classes = ['cell'];

  if (state === CELL_STATE.REVEALED) {
    if (mine) {
      classes.push(isHit ? 'mine-hit' : 'mine-shown');
      content = <span className="mine-icon" style={{ fontSize: emojiSize }}>{isHit ? '💥' : '💣'}</span>;
    } else {
      classes.push('revealed');
      if (adjacent > 0) {
        classes.push('n' + adjacent);
        content = <span className="num" style={{ fontSize }}>{adjacent}</span>;
      }
    }
  } else if (state === CELL_STATE.FLAGGED) {
    classes.push('flagged');
    content = <span style={{ fontSize: emojiSize }}>🚩</span>;
  } else if (state === CELL_STATE.QUESTION) {
    classes.push('question');
    content = <span className="q-icon" style={{ fontSize }}>?</span>;
  } else {
    classes.push('hidden');
    if (devMode && mine) {
      classes.push('dev-mine');
      content = <span style={{ fontSize: Math.max(8, Math.round(sz * 0.35)), opacity: 0.35 }}>💣</span>;
    }
  }

  return (
    <div
      className={classes.join(' ')}
      style={{ width: sz, height: sz }}
      onClick={handleClick}
      onContextMenu={handleRightClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchMove={handleTouchEnd}
    >
      {content}
    </div>
  );
}