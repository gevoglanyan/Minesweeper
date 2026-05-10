import React, { useCallback } from 'react';
import { CELL_STATE, GAME_STATE } from './useMinesweeper';

export default function Cell({ cell, gameState, hitCell, onReveal, onFlag, onChord, cellSize }) {
  const { row, col, mine, adjacent, state } = cell;
  const isHit = hitCell && hitCell.r === row && hitCell.c === col;
  const gameOver = gameState === GAME_STATE.WON || gameState === GAME_STATE.LOST;

  const handleClick = useCallback((e) => {
    e.preventDefault();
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

  const sz = cellSize || 30;
  const fontSize = Math.max(9, Math.round(sz * 0.46));
  const emojSize = Math.max(10, Math.round(sz * 0.52));

  let content = null;
  let classes = ['cell'];

  if (state === CELL_STATE.REVEALED) {
    if (mine) {
      classes.push(isHit ? 'mine-hit' : 'mine-shown');
      content = <span className="mine-icon" style={{ fontSize: emojSize }}>{isHit ? '💥' : '💣'}</span>;
    } else {
      classes.push('revealed');
      if (adjacent > 0) {
        classes.push('n' + adjacent);
        content = <span className="num" style={{ fontSize }}>{adjacent}</span>;
      }
    }
  } else if (state === CELL_STATE.FLAGGED) {
    classes.push('flagged');
    content = <span style={{ fontSize: emojSize }}>🚩</span>;
  } else if (state === CELL_STATE.QUESTION) {
    classes.push('question');
    content = <span className="q-icon" style={{ fontSize }}>?</span>;
  } else {
    classes.push('hidden');
  }

  return (
    <div className={classes.join(' ')} style={{ width: sz, height: sz }}
      onClick={handleClick} onContextMenu={handleRightClick}>
      {content}
    </div>
  );
}