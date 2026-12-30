/** 目录模式：single 单机，multiplayer 联机，both 单机或联机都可以 */
export const PLAY_GAME_MODES = ["single", "multiplayer", "both"] as const;
export type PlayGameMode = (typeof PLAY_GAME_MODES)[number];

export function playGameAllowsMultiplayer(mode: string) {
  return mode === "multiplayer" || mode === "both";
}

export type PlayGamePlayerConnectionStatus = "online" | "disconnected";

export interface PlayGameRoomPlayer {
  id: string;
  name: string;
  joinedAt: number;
  /** 缺省视为 online（兼容旧客户端） */
  connectionStatus?: PlayGamePlayerConnectionStatus;
}

export interface PlayGameRoomSummary {
  id: string;
  playGameSlug: string;
  maxPlayers: number;
  players: PlayGameRoomPlayer[];
  /** 当前在线人数（不含软离线占座） */
  onlinePlayerCount: number;
  /** 最早加入且仍在房间内的玩家，视为房主 */
  hostPlayerId: string | null;
  createdAt: number;
}

export type PlayGameClientMessage =
  | { type: "join"; slug:string; releaseId?:string; roomId: string; playerName?: string; reconnectToken?: string }
  | { type: "leave"; roomId: string }
  | { type: "action"; roomId: string; payload: unknown }
  | { type: "sync"; roomId: string; state: unknown };

export type PlayGameServerMessage =
  | {
      type: "joined";
      roomId: string;
      playerId: string;
      players: PlayGameRoomPlayer[];
      sequence?: number;
      state: unknown;
      reconnectToken: string;
    }
  | { type: "player_joined"; player: PlayGameRoomPlayer }
  | { type: "player_left"; playerId: string; players: PlayGameRoomPlayer[] }
  | { type: "player_disconnected"; playerId: string; players: PlayGameRoomPlayer[] }
  | { type: "player_reconnected"; playerId: string; players: PlayGameRoomPlayer[] }
  | { type: "host_changed"; hostPlayerId: string; players: PlayGameRoomPlayer[] }
  | { type: "action"; from: string; payload: unknown }
  | { type: "state"; sequence?:number; state: unknown }
  | { type: "error"; message: string };
