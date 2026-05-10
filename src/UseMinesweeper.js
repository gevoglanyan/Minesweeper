import { useState, useCallback, useEffect, useRef } from 'react';

export const CELL_STATE = {
  HIDDEN: 'hidden',
  REVEALED: 'revealed',
  FLAGGED: 'flagged',
  QUESTION: 'question',
};

export const GAME_STATE = {
  IDLE: 'idle',
  PLAYING: 'playing',
  WON: 'won',
  LOST: 'lost',
};

export const DIFFICULTIES = {
  beginner:     { rows: 9,  cols: 9,  mines: 10 },
  intermediate: { rows: 16, cols: 16, mines: 40 },
  expert:       { rows: 16, cols: 30, mines: 99 },
};

function createEmptyBoard(rows, cols) {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      row: r, col: c, mine: false, adjacent: 0, state: CELL_STATE.HIDDEN,
    }))
  );
}

function placeMines(board, rows, cols, mineCount, safeR, safeC) {
  const b = board.map(row => row.map(cell => ({ ...cell })));
  let placed = 0;
  while (placed < mineCount) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (b[r][c].mine) continue;
    if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
    b[r][c].mine = true;
    placed++;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (b[r][c].mine) continue;
      let cnt = 0;
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && b[nr][nc].mine) cnt++;
        }
      b[r][c].adjacent = cnt;
    }
  }
  return b;
}

function floodReveal(board, rows, cols, r, c) {
  const b = board.map(row => row.map(cell => ({ ...cell })));
  const stack = [[r, c]];
  while (stack.length) {
    const [cr, cc] = stack.pop();
    if (cr < 0 || cr >= rows || cc < 0 || cc >= cols) continue;
    const cell = b[cr][cc];
    if (cell.state === CELL_STATE.REVEALED || cell.state === CELL_STATE.FLAGGED) continue;
    cell.state = CELL_STATE.REVEALED;
    if (cell.adjacent === 0 && !cell.mine)
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++)
          stack.push([cr + dr, cc + dc]);
  }
  return b;
}

function checkWin(board) {
  return board.every(row => row.every(cell => cell.mine || cell.state === CELL_STATE.REVEALED));
}

export function UseMinesweeper() {
  const [difficulty, setDifficulty] = useState('beginner');
  const [board, setBoard] = useState(() => createEmptyBoard(9, 9));
  const [gameState, setGameState] = useState(GAME_STATE.IDLE);
  const [flagCount, setFlagCount] = useState(0);
  const [time, setTime] = useState(0);
  const [hitCell, setHitCell] = useState(null);
  const [paused, setPaused] = useState(false);

  const timerRef = useRef(null);

  const S = useRef({ gameState: GAME_STATE.IDLE, difficulty: 'beginner', rows: 9, cols: 9, mines: 10, paused: false });

  const { rows, cols, mines } = DIFFICULTIES[difficulty];
  
  S.current.gameState = gameState;
  S.current.difficulty = difficulty;
  S.current.rows = rows;
  S.current.cols = cols;
  S.current.mines = mines;
  S.current.paused = paused;

  const stopTimer = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    timerRef.current = setInterval(() => setTime(t => t + 1), 1000);
  }, [stopTimer]);

  const resetGame = useCallback(() => {
    const { difficulty: d } = S.current;
    const { rows: r, cols: c } = DIFFICULTIES[d];
    stopTimer();
    setBoard(createEmptyBoard(r, c));
    setGameState(GAME_STATE.IDLE);
    S.current.gameState = GAME_STATE.IDLE;
    setPaused(false);
    S.current.paused = false;
    setFlagCount(0);
    setTime(0);
    setHitCell(null);
  }, [stopTimer]);

  const changeDifficulty = useCallback((d) => {
    const { rows: r, cols: c, mines: m } = DIFFICULTIES[d];
    stopTimer();
    setDifficulty(d);
    setBoard(createEmptyBoard(r, c));
    setGameState(GAME_STATE.IDLE);
    S.current = { gameState: GAME_STATE.IDLE, difficulty: d, rows: r, cols: c, mines: m, paused: false };
    setPaused(false);
    setFlagCount(0);
    setTime(0);
    setHitCell(null);
  }, [stopTimer]);

  const togglePause = useCallback(() => {
    if (S.current.gameState !== GAME_STATE.PLAYING) return;
    setPaused(prev => {
      const next = !prev;
      S.current.paused = next;
      if (next) {
        if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
      } else {
        timerRef.current = setInterval(() => setTime(t => t + 1), 1000);
      }
      return next;
    });
  }, []);

  const reveal = useCallback((r, c) => {
    const { gameState: gs, rows: R, cols: C, mines: M } = S.current;
    if (gs === GAME_STATE.WON || gs === GAME_STATE.LOST || S.current.paused) return;

    setBoard(prev => {
      const cell = prev[r][c];
      if (cell.state !== CELL_STATE.HIDDEN && cell.state !== CELL_STATE.QUESTION) return prev;

      let cur = prev;

      if (S.current.gameState === GAME_STATE.IDLE) {
        cur = placeMines(prev, R, C, M, r, c);
        setGameState(GAME_STATE.PLAYING);
        S.current.gameState = GAME_STATE.PLAYING;
        startTimer();
      }

      if (cur[r][c].mine) {
        const exploded = cur.map(row =>
          row.map(cell => cell.mine ? { ...cell, state: CELL_STATE.REVEALED } : cell)
        );
        setGameState(GAME_STATE.LOST);
        S.current.gameState = GAME_STATE.LOST;
        setHitCell({ r, c });
        stopTimer();
        return exploded;
      }

      const next = floodReveal(cur, R, C, r, c);
      if (checkWin(next)) {
        const won = next.map(row =>
          row.map(cell => cell.mine ? { ...cell, state: CELL_STATE.FLAGGED } : cell)
        );
        setFlagCount(M);
        setGameState(GAME_STATE.WON);
        S.current.gameState = GAME_STATE.WON;
        stopTimer();
        return won;
      }
      return next;
    });
  }, [startTimer, stopTimer]);

  const chord = useCallback((r, c) => {
    const { gameState: gs, rows: R, cols: C, mines: M } = S.current;
    if (gs === GAME_STATE.WON || gs === GAME_STATE.LOST || S.current.paused) return;

    setBoard(prev => {
      const cell = prev[r][c];
      if (cell.state !== CELL_STATE.REVEALED || cell.adjacent === 0) return prev;

      let adjFlags = 0;
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < R && nc >= 0 && nc < C && prev[nr][nc].state === CELL_STATE.FLAGGED) adjFlags++;
        }
      if (adjFlags !== cell.adjacent) return prev;

      let cur = prev;
      let hitMine = false, hitR, hitC;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
          const n = cur[nr][nc];
          if (n.state !== CELL_STATE.HIDDEN && n.state !== CELL_STATE.QUESTION) continue;
          if (n.mine) { hitMine = true; hitR = nr; hitC = nc; }
          else cur = floodReveal(cur, R, C, nr, nc);
        }
      }

      if (hitMine) {
        const exploded = cur.map(row =>
          row.map(cell => cell.mine ? { ...cell, state: CELL_STATE.REVEALED } : cell)
        );
        setGameState(GAME_STATE.LOST);
        S.current.gameState = GAME_STATE.LOST;
        setHitCell({ r: hitR, c: hitC });
        stopTimer();
        return exploded;
      }
      if (checkWin(cur)) {
        const won = cur.map(row =>
          row.map(cell => cell.mine ? { ...cell, state: CELL_STATE.FLAGGED } : cell)
        );
        setFlagCount(M);
        setGameState(GAME_STATE.WON);
        S.current.gameState = GAME_STATE.WON;
        stopTimer();
        return won;
      }
      return cur;
    });
  }, [stopTimer]);

  const flag = useCallback((r, c) => {
    const { gameState: gs } = S.current;
    if (gs === GAME_STATE.WON || gs === GAME_STATE.LOST || S.current.paused) return;
    setBoard(prev => {
      const cell = prev[r][c];
      if (cell.state === CELL_STATE.REVEALED) return prev;
      const next = cell.state === CELL_STATE.HIDDEN ? CELL_STATE.FLAGGED
        : cell.state === CELL_STATE.FLAGGED ? CELL_STATE.QUESTION
        : CELL_STATE.HIDDEN;
      const b = prev.map(row => row.map(c2 => ({ ...c2 })));
      b[r][c].state = next;
      setFlagCount(b.flat().filter(c2 => c2.state === CELL_STATE.FLAGGED).length);
      return b;
    });
  }, []);

  useEffect(() => () => stopTimer(), [stopTimer]);

  return {
    board, gameState, difficulty, rows, cols,
    mines, flagCount, time, hitCell, paused,
    reveal, flag, chord,
    resetGame, changeDifficulty, togglePause,
  };
}