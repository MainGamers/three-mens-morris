import assert from "node:assert/strict";
import test from "node:test";
import {
  applyThreeMensMorrisMove,
  applyThreeMensMorrisPlace,
  canMoveThreeMensMorris,
  canPlaceThreeMensMorris,
  checkThreeMensMorrisWin,
  countThreeMensMorrisPieces,
  createInitialThreeMensMorrisState,
  getEmptyCells,
  getLegalMovesFrom,
  getThreeMensMorrisGamePhase,
  hasAnyLegalMove,
  type ThreeMensMorrisOnlineState,
  type ThreeMensMorrisSide,
} from "../src/utils/three-mens-morris-online";

function boardFrom(rows: string[]): (ThreeMensMorrisSide | null)[][] {
  return rows.map((line) =>
    [...line].map((ch) => {
      if (ch === "B") return "black";
      if (ch === "W") return "white";
      return null;
    }),
  );
}

function placeAll(
  state: ThreeMensMorrisOnlineState,
  moves: Array<[number, number]>,
) {
  let current = state;
  for (const [row, col] of moves) {
    const next = applyThreeMensMorrisPlace(current, row, col, current.currentSide);
    assert.ok(next, `place ${row},${col} should be legal`);
    current = next;
  }
  return current;
}

test("placement win: black completes a row with the third stone", () => {
  const after = placeAll(createInitialThreeMensMorrisState(), [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
    [0, 2],
  ]);
  assert.equal(after.winner, "black");
  assert.equal(after.winReason, "line");
  assert.equal(checkThreeMensMorrisWin(after.board, "black"), true);
});

test("each side may place at most three stones", () => {
  const board = boardFrom(["BW.", "BW.", "B.."]);
  assert.equal(countThreeMensMorrisPieces(board, "black"), 3);
  assert.equal(canPlaceThreeMensMorris(board, 0, 2, "black"), false);
  assert.equal(getThreeMensMorrisGamePhase(board), "placing");
});

test("after six stones the game enters the moving phase", () => {
  const after = placeAll(createInitialThreeMensMorrisState(), [
    [0, 0],
    [0, 2],
    [2, 0],
    [1, 1],
    [2, 2],
    [1, 2],
  ]);
  assert.equal(after.winner, null);
  assert.equal(getThreeMensMorrisGamePhase(after.board), "moving");
  assert.equal(after.currentSide, "black");
});

test("in the moving phase a piece may go to any empty cell", () => {
  const board = boardFrom(["B.W", "W.W", "B.B"]);
  assert.equal(getThreeMensMorrisGamePhase(board), "moving");
  assert.equal(getEmptyCells(board).length, 3);
  assert.equal(getLegalMovesFrom(board, 0, 0).length, 3);
  assert.equal(
    canMoveThreeMensMorris(board, { row: 0, col: 0 }, { row: 0, col: 1 }, "black"),
    true,
  );
  assert.equal(
    canMoveThreeMensMorris(board, { row: 0, col: 0 }, { row: 2, col: 1 }, "black"),
    true,
  );
  const state = createInitialThreeMensMorrisState();
  state.board = board;
  state.currentSide = "black";
  const jumped = applyThreeMensMorrisMove(
    state,
    { row: 0, col: 0 },
    { row: 2, col: 1 },
    "black",
  );
  assert.ok(jumped);
  assert.equal(jumped.board[0]?.[0], null);
  assert.equal(jumped.board[2]?.[1], "black");
});

test("moving onto an occupied cell is illegal", () => {
  const board = boardFrom(["BW.", "W..", "BWB"]);
  assert.equal(getThreeMensMorrisGamePhase(board), "moving");
  assert.equal(
    canMoveThreeMensMorris(board, { row: 0, col: 0 }, { row: 0, col: 1 }, "black"),
    false,
  );
});

test("cannot move a piece onto its own cell", () => {
  const board = boardFrom(["B.W", "W.W", "B.B"]);
  assert.equal(
    canMoveThreeMensMorris(board, { row: 0, col: 0 }, { row: 0, col: 0 }, "black"),
    false,
  );
});

test("flying to a distant empty cell can complete a line", () => {
  const state = createInitialThreeMensMorrisState();
  state.board = boardFrom([".BB", ".WW", "W.B"]);
  state.currentSide = "black";
  const after = applyThreeMensMorrisMove(
    state,
    { row: 2, col: 2 },
    { row: 0, col: 0 },
    "black",
  );
  assert.ok(after);
  assert.equal(after.winner, "black");
  assert.equal(after.winReason, "line");
  assert.equal(after.board[0]?.[0], "black");
  assert.equal(after.board[2]?.[2], null);
});

test("as long as empty cells remain, a player with pieces can move", () => {
  const board = boardFrom(["BW.", "WW.", "..."]);
  assert.equal(hasAnyLegalMove(board, "black"), true);
  assert.ok(getLegalMovesFrom(board, 0, 0).some((cell) => cell.row === 2 && cell.col === 2));
});
