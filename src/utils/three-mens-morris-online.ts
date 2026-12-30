export type ThreeMensMorrisSide = "black" | "white";

export const THREE_MENS_MORRIS_BOARD_SIZE = 3;
export const THREE_MENS_MORRIS_PIECES_PER_SIDE = 3;

export type ThreeMensMorrisGamePhase = "placing" | "moving";

export interface ThreeMensMorrisPosition {
  row: number;
  col: number;
}

export interface ThreeMensMorrisMoveLogEntry {
  id: number;
  side: ThreeMensMorrisSide;
  kind: "place" | "move";
  fromRow?: number;
  fromCol?: number;
  row: number;
  col: number;
}

export type ThreeMensMorrisWinReason = "line" | "noMoves" | "surrender";

export interface ThreeMensMorrisOnlineState {
  phase: "playing";
  board: (ThreeMensMorrisSide | null)[][];
  currentSide: ThreeMensMorrisSide;
  winner: ThreeMensMorrisSide | null;
  winReason: ThreeMensMorrisWinReason | null;
  moveLog: ThreeMensMorrisMoveLogEntry[];
  moveIndex: number;
  lastMove: ThreeMensMorrisPosition | null;
  lastFrom: ThreeMensMorrisPosition | null;
  playerSides: Record<string, ThreeMensMorrisSide>;
}

export type ThreeMensMorrisOnlineAction =
  | { kind: "place"; state: ThreeMensMorrisOnlineState }
  | { kind: "move"; state: ThreeMensMorrisOnlineState }
  | { kind: "surrender"; state: ThreeMensMorrisOnlineState }
  | { kind: "rematch"; state: ThreeMensMorrisOnlineState }
  | { kind: "undo"; undoOf: number; state: ThreeMensMorrisOnlineState };

const WIN_LINES: ReadonlyArray<readonly ThreeMensMorrisPosition[]> = [
  [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }],
  [{ row: 1, col: 0 }, { row: 1, col: 1 }, { row: 1, col: 2 }],
  [{ row: 2, col: 0 }, { row: 2, col: 1 }, { row: 2, col: 2 }],
  [{ row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 0 }],
  [{ row: 0, col: 1 }, { row: 1, col: 1 }, { row: 2, col: 1 }],
  [{ row: 0, col: 2 }, { row: 1, col: 2 }, { row: 2, col: 2 }],
  [{ row: 0, col: 0 }, { row: 1, col: 1 }, { row: 2, col: 2 }],
  [{ row: 0, col: 2 }, { row: 1, col: 1 }, { row: 2, col: 0 }],
];

export function createEmptyThreeMensMorrisBoard(): (ThreeMensMorrisSide | null)[][] {
  return Array.from({ length: THREE_MENS_MORRIS_BOARD_SIZE }, () =>
    Array<ThreeMensMorrisSide | null>(THREE_MENS_MORRIS_BOARD_SIZE).fill(null),
  );
}

export function buildThreeMensMorrisPlayerSides(
  playerIds: string[],
): Record<string, ThreeMensMorrisSide> {
  const sides: Record<string, ThreeMensMorrisSide> = {};
  if (playerIds[0]) sides[playerIds[0]] = "black";
  if (playerIds[1]) sides[playerIds[1]] = "white";
  return sides;
}

export function oppositeThreeMensMorrisSide(side: ThreeMensMorrisSide): ThreeMensMorrisSide {
  return side === "black" ? "white" : "black";
}

export function isInsideThreeMensMorrisBoard(row: number, col: number) {
  return (
    row >= 0
    && col >= 0
    && row < THREE_MENS_MORRIS_BOARD_SIZE
    && col < THREE_MENS_MORRIS_BOARD_SIZE
  );
}

export function countThreeMensMorrisPieces(
  board: (ThreeMensMorrisSide | null)[][],
  side?: ThreeMensMorrisSide,
) {
  let count = 0;
  for (const line of board) {
    for (const cell of line) {
      if (side ? cell === side : cell !== null) count += 1;
    }
  }
  return count;
}

export function getThreeMensMorrisGamePhase(
  board: (ThreeMensMorrisSide | null)[][],
): ThreeMensMorrisGamePhase {
  return countThreeMensMorrisPieces(board) < THREE_MENS_MORRIS_PIECES_PER_SIDE * 2
    ? "placing"
    : "moving";
}

export function getEmptyCells(
  board: (ThreeMensMorrisSide | null)[][],
): ThreeMensMorrisPosition[] {
  const cells: ThreeMensMorrisPosition[] = [];
  for (let row = 0; row < THREE_MENS_MORRIS_BOARD_SIZE; row += 1) {
    for (let col = 0; col < THREE_MENS_MORRIS_BOARD_SIZE; col += 1) {
      if (board[row]?.[col] === null) cells.push({ row, col });
    }
  }
  return cells;
}

export function checkThreeMensMorrisWin(
  board: (ThreeMensMorrisSide | null)[][],
  side: ThreeMensMorrisSide,
): boolean {
  return WIN_LINES.some((line) => line.every((point) => board[point.row]?.[point.col] === side));
}

export function findThreeMensMorrisWinLine(
  board: (ThreeMensMorrisSide | null)[][],
  side: ThreeMensMorrisSide,
): ThreeMensMorrisPosition[] {
  const line = WIN_LINES.find((points) => points.every((point) => board[point.row]?.[point.col] === side));
  return line ? line.map((point) => ({ ...point })) : [];
}

/** 走子阶段：选中己子后，可落到棋盘上任意空格 */
export function getLegalMovesFrom(
  board: (ThreeMensMorrisSide | null)[][],
  row: number,
  col: number,
): ThreeMensMorrisPosition[] {
  if (!isInsideThreeMensMorrisBoard(row, col) || !board[row]?.[col]) return [];
  return getEmptyCells(board);
}

export function hasAnyLegalMove(
  board: (ThreeMensMorrisSide | null)[][],
  side: ThreeMensMorrisSide,
): boolean {
  if (getEmptyCells(board).length === 0) return false;
  for (let row = 0; row < THREE_MENS_MORRIS_BOARD_SIZE; row += 1) {
    for (let col = 0; col < THREE_MENS_MORRIS_BOARD_SIZE; col += 1) {
      if (board[row]?.[col] === side) return true;
    }
  }
  return false;
}

export function canPlaceThreeMensMorris(
  board: (ThreeMensMorrisSide | null)[][],
  row: number,
  col: number,
  side: ThreeMensMorrisSide,
): boolean {
  if (getThreeMensMorrisGamePhase(board) !== "placing") return false;
  if (!isInsideThreeMensMorrisBoard(row, col)) return false;
  if (board[row]?.[col] !== null) return false;
  return countThreeMensMorrisPieces(board, side) < THREE_MENS_MORRIS_PIECES_PER_SIDE;
}

export function canMoveThreeMensMorris(
  board: (ThreeMensMorrisSide | null)[][],
  from: ThreeMensMorrisPosition,
  to: ThreeMensMorrisPosition,
  side: ThreeMensMorrisSide,
): boolean {
  if (getThreeMensMorrisGamePhase(board) !== "moving") return false;
  if (board[from.row]?.[from.col] !== side) return false;
  if (!isInsideThreeMensMorrisBoard(to.row, to.col)) return false;
  if (from.row === to.row && from.col === to.col) return false;
  return board[to.row]?.[to.col] === null;
}

export function createInitialThreeMensMorrisState(
  playerSides: Record<string, ThreeMensMorrisSide> = {},
): ThreeMensMorrisOnlineState {
  return {
    phase: "playing",
    board: createEmptyThreeMensMorrisBoard(),
    currentSide: "black",
    winner: null,
    winReason: null,
    moveLog: [],
    moveIndex: 0,
    lastMove: null,
    lastFrom: null,
    playerSides,
  };
}

function cloneBoard(board: (ThreeMensMorrisSide | null)[][]) {
  return board.map((line) => [...line]);
}

function cloneState(state: ThreeMensMorrisOnlineState): ThreeMensMorrisOnlineState {
  return {
    phase: "playing",
    board: cloneBoard(state.board),
    currentSide: state.currentSide,
    winner: state.winner,
    winReason: state.winReason,
    moveLog: state.moveLog.map((entry) => ({ ...entry })),
    moveIndex: state.moveIndex,
    lastMove: state.lastMove ? { ...state.lastMove } : null,
    lastFrom: state.lastFrom ? { ...state.lastFrom } : null,
    playerSides: { ...state.playerSides },
  };
}

function resolveTurnAfterAction(next: ThreeMensMorrisOnlineState) {
  if (next.winner) return;
  next.currentSide = oppositeThreeMensMorrisSide(next.currentSide);
  if (getThreeMensMorrisGamePhase(next.board) !== "moving") return;
  if (!hasAnyLegalMove(next.board, next.currentSide)) {
    next.winner = oppositeThreeMensMorrisSide(next.currentSide);
    next.winReason = "noMoves";
  }
}

/** 布子；非法返回 null */
export function applyThreeMensMorrisPlace(
  state: ThreeMensMorrisOnlineState,
  row: number,
  col: number,
  side: ThreeMensMorrisSide,
): ThreeMensMorrisOnlineState | null {
  if (state.winner) return null;
  if (state.currentSide !== side) return null;
  if (!canPlaceThreeMensMorris(state.board, row, col, side)) return null;

  const next = cloneState(state);
  next.board[row]![col] = side;
  next.moveIndex += 1;
  next.lastMove = { row, col };
  next.lastFrom = null;
  next.moveLog = [
    ...next.moveLog,
    { id: next.moveIndex, side, kind: "place", row, col },
  ];

  if (checkThreeMensMorrisWin(next.board, side)) {
    next.winner = side;
    next.winReason = "line";
    return next;
  }

  resolveTurnAfterAction(next);
  return next;
}

/** 走子到任意空格；非法返回 null */
export function applyThreeMensMorrisMove(
  state: ThreeMensMorrisOnlineState,
  from: ThreeMensMorrisPosition,
  to: ThreeMensMorrisPosition,
  side: ThreeMensMorrisSide,
): ThreeMensMorrisOnlineState | null {
  if (state.winner) return null;
  if (state.currentSide !== side) return null;
  if (!canMoveThreeMensMorris(state.board, from, to, side)) return null;

  const next = cloneState(state);
  next.board[from.row]![from.col] = null;
  next.board[to.row]![to.col] = side;
  next.moveIndex += 1;
  next.lastFrom = { ...from };
  next.lastMove = { ...to };
  next.moveLog = [
    ...next.moveLog,
    {
      id: next.moveIndex,
      side,
      kind: "move",
      fromRow: from.row,
      fromCol: from.col,
      row: to.row,
      col: to.col,
    },
  ];

  if (checkThreeMensMorrisWin(next.board, side)) {
    next.winner = side;
    next.winReason = "line";
    return next;
  }

  resolveTurnAfterAction(next);
  return next;
}

export function applyThreeMensMorrisSurrender(
  state: ThreeMensMorrisOnlineState,
  loser: ThreeMensMorrisSide,
): ThreeMensMorrisOnlineState {
  const next = cloneState(state);
  next.winner = oppositeThreeMensMorrisSide(loser);
  next.winReason = "surrender";
  return next;
}
