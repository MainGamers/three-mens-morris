import type { PlayGameRoomPlayer } from "~/shared/play-game-multiplayer";

export const PLAY_GAME_FIRST_MOVES = ["random", "host", "guest"] as const;
export type PlayGameFirstMove = (typeof PLAY_GAME_FIRST_MOVES)[number];

/** 房主把先手设置同步给对手；只走 action，不写 room.state（state 非空会把等待期宽限缩成对局期） */
export interface PlayGameFirstMoveAction {
  kind: "first-move";
  firstMove: PlayGameFirstMove;
  swapped: boolean;
}

type SeatPlayer = Pick<PlayGameRoomPlayer, "id" | "joinedAt">;

export function isPlayGameFirstMove(value: unknown): value is PlayGameFirstMove {
  return typeof value === "string" && (PLAY_GAME_FIRST_MOVES as readonly string[]).includes(value);
}

/** 按加入时间排序，首位即房主 */
export function sortPlayGamePlayerIds(players: readonly SeatPlayer[]): string[] {
  return [...players].sort((a, b) => a.joinedAt - b.joinedAt).map((player) => player.id);
}

/** 排出 [先手, 后手] 玩家 id；random 由 roll 决定房主是否先手 */
export function orderPlayGamePlayersByFirstMove(
  players: readonly SeatPlayer[],
  firstMove: PlayGameFirstMove,
  roll: () => number = Math.random,
): string[] {
  const ids = sortPlayGamePlayerIds(players);
  const hostFirst = firstMove === "random" ? roll() < 0.5 : firstMove === "host";
  return hostFirst ? ids : [...ids].reverse();
}

/** 上一局谁先手，下一局就让另一方先手 */
export function swapPlayGameFirstMove(
  lastFirstPlayerId: string,
  players: readonly SeatPlayer[],
): PlayGameFirstMove {
  return sortPlayGamePlayerIds(players)[0] === lastFirstPlayerId ? "guest" : "host";
}

export function findPlayGameFirstPlayerId<S extends string>(
  playerSides: Record<string, S>,
  firstSide: S,
): string | undefined {
  return Object.keys(playerSides).find((id) => playerSides[id] === firstSide);
}
