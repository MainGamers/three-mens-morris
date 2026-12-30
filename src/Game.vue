<template>
  <PlayStageFrame slug="three-mens-morris" :exit-guard="exitGuard">
    <template #info>
      <section class="pg-info-block">
        <h3 class="pg-info-title">{{ $t('threeMensMorris.sections.rules') }}</h3>
        <ol class="pg-rules-list list-decimal">
          <li v-for="rule in baseRules" :key="rule">{{ rule }}</li>
        </ol>
      </section>
    </template>
        <PlayGameMultiplayerLobby ref="lobbyRef" variant="overlay" play-game-slug="three-mens-morris"
          :max-players="2" :min-players="2" :match-started="matchStarted" @start="onHostStartGame"
          @room-ready="onRoomReady" @leave="onLobbyLeave" @state-change="onLobbyStateChange">
          <template #settings>
            <PlayGameModePicker :label="$t('playGames.firstMove.label')" :options="firstMoveOptions"
              :model-value="firstMove" :disabled="!isHost" :hint="firstMoveHint"
              @update:model-value="selectFirstMove"></PlayGameModePicker>
          </template>
        </PlayGameMultiplayerLobby>

        <PlayGameStatusBar :online="lobbyState.isInRoom && matchStarted">
          <PlayGameStatusChip v-if="matchStarted && turnStatusLabel" :variant="statusChipVariant">
            {{ turnStatusLabel }}
          </PlayGameStatusChip>
          <PlayGameStatusChip v-if="matchStarted && !winner" variant="muted">
            {{ $t(`threeMensMorris.status.${gamePhase}`) }}
          </PlayGameStatusChip>
          <PlayGameStatusChip v-if="undoNotice" variant="accent" role="status">
            {{ undoNotice }}
          </PlayGameStatusChip>
          <template #online>
            <PlayGameOnlineBadge @leave="handleLeaveAction"></PlayGameOnlineBadge>
          </template>
        </PlayGameStatusBar>

        <p v-if="sessionNotice"
          class="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-100"
          role="status">
          {{ sessionNotice }}
        </p>

        <div class="mm-table" :style="woodStyle">
          <div class="mm-table__layout">
          <PlayGamePlayerPlate v-bind="plateProps(topSide)" class="mm-table__top">
            <span class="mm-hand" :aria-label="$t('threeMensMorris.inHand', { count: stonesInHand[topSide] })">
              <span v-for="index in THREE_MENS_MORRIS_PIECES_PER_SIDE" :key="index" class="mm-hand__stone mm-mark"
                :class="[markClass(topSide), { 'is-used': index > stonesInHand[topSide] }]"></span>
            </span>
          </PlayGamePlayerPlate>

          <div class="mm-table__board">
          <div class="mm-board" :class="{ 'is-ended': Boolean(winner) }">
            <div class="mm-board__surface">
              <svg class="mm-board__lines" viewBox="0 0 3 3" aria-hidden="true" focusable="false">
                <rect class="mm-line" x="0.06" y="0.06" width="2.88" height="2.88" rx="0.04"></rect>
                <line class="mm-line" x1="1" y1="0.06" x2="1" y2="2.94"></line>
                <line class="mm-line" x1="2" y1="0.06" x2="2" y2="2.94"></line>
                <line class="mm-line" x1="0.06" y1="1" x2="2.94" y2="1"></line>
                <line class="mm-line" x1="0.06" y1="2" x2="2.94" y2="2"></line>
                <rect v-if="lastFrom && !winner" class="mm-from" :x="lastFrom.col + 0.14" :y="lastFrom.row + 0.14"
                  width="0.72" height="0.72" rx="0.08"></rect>
              </svg>

              <svg v-if="winLine.length" class="mm-board__win" viewBox="0 0 3 3" aria-hidden="true"
                focusable="false">
                <line pathLength="1" :x1="pointPos(winLine[0]!.col)" :y1="pointPos(winLine[0]!.row)"
                  :x2="pointPos(winLine[2]!.col)" :y2="pointPos(winLine[2]!.row)"></line>
              </svg>

              <div class="mm-slots" :class="{ 'is-locked': !canInteract }" :data-side="mySide ?? undefined"
                :aria-label="$t('threeMensMorris.boardAriaLabel')" :aria-hidden="winner ? 'true' : undefined">
                <button v-for="cell in boardCells" :key="cell.key" type="button" class="mm-slot"
                  :class="slotClasses(cell.row, cell.col)" :style="{ '--col': cell.col, '--row': cell.row }"
                  :aria-label="formatCoord(cell.row, cell.col)"
                  :aria-pressed="isSelected(cell.row, cell.col) ? 'true' : undefined"
                  :aria-disabled="!isCellInteractive(cell.row, cell.col) ? 'true' : undefined"
                  @click="handleCellClick(cell.row, cell.col)">
                  <span v-if="board[cell.row]?.[cell.col]" :key="stoneKey(cell.row, cell.col)" class="mm-mark"
                    :class="stoneClasses(cell.row, cell.col)" :style="slideStyle(cell.row, cell.col)"
                    aria-hidden="true"></span>
                  <span v-else-if="showHint(cell.row, cell.col)" class="mm-mark mm-mark--hint"
                    :class="markClass(currentSide)" aria-hidden="true"></span>
                  <span v-if="recall && !recall.from && samePoint(recall.to, cell.row, cell.col)"
                    :key="`g${recall.seq}`" class="mm-mark mm-mark--ghost" :class="markClass(recall.side)"
                    aria-hidden="true"></span>
                </button>
              </div>

              <Transition name="mm-toast">
                <p v-if="selectHintVisible" class="mm-toast" role="status">{{ $t('threeMensMorris.selectHint') }}</p>
              </Transition>
            </div>

            <PlayGameEndOverlay v-if="endOverlayVisible" title-id="morris-end-title" :title="endTitle"
              :subtitle="endSubtitle" :title-class="endTitleClass">
              <PlayGameModePicker :label="$t('playGames.firstMove.label')" :options="firstMoveOptions"
                :model-value="firstMove" :disabled="!isHost" :hint="firstMoveHint"
                @update:model-value="selectFirstMove"></PlayGameModePicker>
              <button v-if="isHost" type="button" class="pg-end-replay mt-0.5" @click="handlePlayAgain">
                {{ $t('threeMensMorris.playAgain') }}
              </button>
              <p v-else class="text-xs text-slate-500 dark:text-slate-400">{{ $t('threeMensMorris.hostRematchHint') }}
              </p>
            </PlayGameEndOverlay>
          </div>
          </div>

          <PlayGamePlayerPlate v-bind="plateProps(viewSide)" class="mm-table__bottom">
            <span class="mm-hand" :aria-label="$t('threeMensMorris.inHand', { count: stonesInHand[viewSide] })">
              <span v-for="index in THREE_MENS_MORRIS_PIECES_PER_SIDE" :key="index" class="mm-hand__stone mm-mark"
                :class="[markClass(viewSide), { 'is-used': index > stonesInHand[viewSide] }]"></span>
            </span>
          </PlayGamePlayerPlate>

          <div v-if="canSurrender" class="pg-toolbar mm-toolbar mm-table__tools">
            <button type="button" class="pg-tool-btn" :disabled="!canUndo" :title="undoTitle" @click="handleUndo">
              <ArrowUturnLeftIcon class="h-4 w-4" aria-hidden="true"></ArrowUturnLeftIcon>
              <span>{{ $t('playGames.undo.label') }}</span>
            </button>
            <PlayGameSurrenderButton :label="$t('threeMensMorris.surrender')" @click="handleSurrender">
            </PlayGameSurrenderButton>
          </div>
          </div>
        </div>
    <template #record>
      <TransitionGroup v-if="displayLog.length" tag="ol" name="mm-record" class="pg-game-record">
        <li v-for="entry in displayLog" :key="entry.id" class="pg-game-record__item">
          <span class="mm-record-mark mm-mark" :class="markClass(entry.side)" aria-hidden="true"></span>
          <p class="pg-game-record__text">{{ entry.text }}</p>
        </li>
      </TransitionGroup>
      <p v-else class="pg-info-text">{{ $t('threeMensMorris.log.empty') }}</p>
    </template>
  </PlayStageFrame>
</template>

<script setup lang="ts">
import { useI18n, useConfirm, useRuntimeConfig } from "#imports";
import { ArrowUturnLeftIcon } from "~/lib/game/outline";
import PlayStageFrame from "~/components/play-games/PlayStageFrame.vue";
import PlayGameStatusBar from "~/components/play-games/PlayGameStatusBar.vue";
import PlayGameStatusChip from "~/components/play-games/PlayGameStatusChip.vue";
import PlayGameEndOverlay from "~/components/play-games/PlayGameEndOverlay.vue";
import PlayGameSurrenderButton from "~/components/play-games/PlayGameSurrenderButton.vue";
import PlayGameMultiplayerLobby from "~/components/play-games/PlayGameMultiplayerLobby.vue";
import PlayGameOnlineBadge from "~/components/play-games/PlayGameOnlineBadge.vue";
import PlayGamePlayerPlate from "~/components/play-games/PlayGamePlayerPlate.vue";
import PlayGameModePicker from "~/components/play-games/PlayGameModePicker.vue";
import type { PlayGameLobbyStartContext } from "~/composables/usePlayGameLobby";
import { usePlayGameUndo } from "~/composables/usePlayGameUndo";
import { usePlayGameFirstMove } from "~/composables/usePlayGameFirstMove";
import { usePlayGamePlayCount } from "~/composables/usePlayGamePlayCount";
import { findPlayGameFirstPlayerId, sortPlayGamePlayerIds } from "~/utils/play-game-first-move";
import {
  THREE_MENS_MORRIS_BOARD_SIZE,
  THREE_MENS_MORRIS_PIECES_PER_SIDE,
  applyThreeMensMorrisMove,
  applyThreeMensMorrisPlace,
  applyThreeMensMorrisSurrender,
  buildThreeMensMorrisPlayerSides,
  countThreeMensMorrisPieces,
  createInitialThreeMensMorrisState,
  findThreeMensMorrisWinLine,
  getLegalMovesFrom,
  getThreeMensMorrisGamePhase,
  type ThreeMensMorrisMoveLogEntry,
  type ThreeMensMorrisOnlineAction,
  type ThreeMensMorrisOnlineState,
  type ThreeMensMorrisPosition,
  type ThreeMensMorrisSide,
} from "./utils/three-mens-morris-online";
import { buildPlayGameWoodStyle, vibratePlayGame } from "~/utils/play-game-feedback";
import { recordPlayGamePlay } from "~/utils/record-play-game-play";
import { computed, onBeforeUnmount, ref, watch } from "~/lib/game/vue";



const { t, tm } = useI18n();
const confirm = useConfirm();
const runtimeConfig = useRuntimeConfig();



const COL_LABELS = "ABC";
const END_OVERLAY_DELAY_MS = 1000;

const woodStyle = buildPlayGameWoodStyle(runtimeConfig.public.r2Domain as string | undefined);

const matchStarted = ref(false);
const lobbyRef = ref<InstanceType<typeof PlayGameMultiplayerLobby> | null>(null);
const lobbyState = ref({
  isInRoom: false,
  isHost: false,
  playerCount: 0,
  maxPlayers: 2,
  canStart: false,
  waitingForPlayers: false,
});
const lobbyContext = ref<PlayGameLobbyStartContext | null>(null);
const sessionNotice = ref<string | null>(null);
const multiplayerHandlersReady = ref(false);
const mySide = ref<ThreeMensMorrisSide | null>(null);
const playerSidesMap = ref<Record<string, ThreeMensMorrisSide>>({});
const {
  firstMove,
  pickerOptions: firstMoveOptions,
  hint: firstMoveHint,
  select: selectFirstMove,
  attach: attachFirstMove,
  drawPlayerOrder: drawFirstMoveOrder,
  presetSwap: presetFirstMoveSwap,
  reset: resetFirstMove,
} = usePlayGameFirstMove({ firstSideName: () => getSideName("black") });
const selected = ref<ThreeMensMorrisPosition | null>(null);

const board = ref(createInitialThreeMensMorrisState().board);
const currentSide = ref<ThreeMensMorrisSide>("black");
const winner = ref<ThreeMensMorrisSide | null>(null);
const winReason = ref<ThreeMensMorrisOnlineState["winReason"]>(null);
const moveLog = ref<ThreeMensMorrisOnlineState["moveLog"]>([]);
const moveIndex = ref(0);
const lastMove = ref<ThreeMensMorrisPosition | null>(null);
const lastFrom = ref<ThreeMensMorrisPosition | null>(null);
const endOverlayVisible = ref(false);
let endOverlayTimer: ReturnType<typeof setTimeout> | null = null;

const undo = usePlayGameUndo<ThreeMensMorrisOnlineState>();
const undoNotice = undo.notice;
/** 悔棋回放：撤回布子时原位留一颗淡出的虚影，撤回走子时棋子从 to 滑回 from */
const recall = ref<{
  seq: number;
  side: ThreeMensMorrisSide;
  to: ThreeMensMorrisPosition;
  from: ThreeMensMorrisPosition | null;
} | null>(null);
let recallSeq = 0;

const boardCells = Array.from(
  { length: THREE_MENS_MORRIS_BOARD_SIZE * THREE_MENS_MORRIS_BOARD_SIZE },
  (_, index) => {
    const row = Math.floor(index / THREE_MENS_MORRIS_BOARD_SIZE);
    const col = index % THREE_MENS_MORRIS_BOARD_SIZE;
    return { row, col, key: `${row}-${col}` };
  },
);

const baseRules = computed(() => {
  const rules = tm("threeMensMorris.rules.base") as string[];
  return Array.isArray(rules) ? rules : [];
});

const gamePhase = computed(() => getThreeMensMorrisGamePhase(board.value));
const currentSideLabel = computed(() => getSideName(currentSide.value));
const isHost = computed(() => lobbyState.value.isHost);
const isMyTurn = computed(
  () => !matchStarted.value || (mySide.value !== null && currentSide.value === mySide.value),
);
const canInteract = computed(
  () => matchStarted.value && !winner.value && isMyTurn.value && mySide.value !== null,
);

const turnStatusLabel = computed(() => {
  if (!matchStarted.value || winner.value) return "";
  if (isMyTurn.value) return t("threeMensMorris.status.myTurn");
  return t("threeMensMorris.status.theirTurn", { side: currentSideLabel.value });
});

const statusChipVariant = computed((): "accent" | "black" | "white" => {
  if (isMyTurn.value && !winner.value) return "accent";
  return currentSide.value === "black" ? "black" : "white";
});

const viewSide = computed<ThreeMensMorrisSide>(() => mySide.value ?? "black");
const topSide = computed<ThreeMensMorrisSide>(() => (viewSide.value === "black" ? "white" : "black"));

const stonesInHand = computed<Record<ThreeMensMorrisSide, number>>(() => ({
  black: THREE_MENS_MORRIS_PIECES_PER_SIDE - countThreeMensMorrisPieces(board.value, "black"),
  white: THREE_MENS_MORRIS_PIECES_PER_SIDE - countThreeMensMorrisPieces(board.value, "white"),
}));

const winLine = computed(() => {
  if (!winner.value || winReason.value !== "line") return [];
  return findThreeMensMorrisWinLine(board.value, winner.value);
});

const winKeys = computed(() => new Set(winLine.value.map((point) => `${point.row}-${point.col}`)));

const selectHintVisible = computed(
  () => canInteract.value && gamePhase.value === "moving" && !selected.value,
);

const endTitle = computed(() => {
  if (!winner.value) return "";
  if (mySide.value) {
    return winner.value === mySide.value ? t("playGames.result.win") : t("playGames.result.lose");
  }
  return winnerText(winner.value);
});

const endSubtitle = computed(() => {
  if (winner.value && mySide.value) {
    return `${winnerText(winner.value)} · ${t("threeMensMorris.gameOver")}`;
  }
  return t("threeMensMorris.gameOver");
});

const endTitleClass = computed(() => {
  if (mySide.value && winner.value) {
    return winner.value === mySide.value
      ? "text-amber-600 dark:text-amber-300"
      : "text-slate-700 dark:text-slate-200";
  }
  return "text-slate-900 dark:text-slate-50";
});

const canSurrender = computed(
  () => matchStarted.value && Boolean(mySide.value) && !winner.value,
);

const canUndo = computed(
  () =>
    canSurrender.value
    && currentSide.value !== mySide.value
    && undo.isAvailable(moveIndex.value),
);

const undoTitle = computed(() =>
  canUndo.value ? t("playGames.undo.title") : t("playGames.undo.unavailable"),
);

const legalTargets = computed(() => {
  if (!selected.value || winner.value || gamePhase.value !== "moving") return [];
  return getLegalMovesFrom(board.value, selected.value.row, selected.value.col);
});

const displayLog = computed(() =>
  [...moveLog.value]
    .reverse()
    .slice(0, 24)
    .map((entry) => ({
      id: entry.id,
      side: entry.side,
      text:
        entry.kind === "move"
          ? t("threeMensMorris.log.move", {
            side: getSideName(entry.side),
            from: formatCoord(entry.fromRow ?? 0, entry.fromCol ?? 0),
            coord: formatCoord(entry.row, entry.col),
          })
          : t("threeMensMorris.log.place", {
            side: getSideName(entry.side),
            coord: formatCoord(entry.row, entry.col),
          }),
    })),
);

function winnerText(side: ThreeMensMorrisSide) {
  if (winReason.value === "noMoves") {
    return t("threeMensMorris.winnerNoMoves", { side: getSideName(side) });
  }
  return t("threeMensMorris.winner", { side: getSideName(side) });
}

function pointPos(index: number) {
  return index + 0.5;
}

function markClass(side: ThreeMensMorrisSide) {
  return side === "black" ? "mm-mark--x" : "mm-mark--o";
}

function showHint(row: number, col: number) {
  if (board.value[row]?.[col]) return false;
  return isLegalTarget(row, col) || (canInteract.value && gamePhase.value === "placing");
}

function getSideName(side: ThreeMensMorrisSide) {
  return t(`threeMensMorris.side.${side}`);
}

function formatCoord(row: number, col: number) {
  return t("threeMensMorris.coord", {
    col: COL_LABELS[col] ?? String(col + 1),
    row: String(THREE_MENS_MORRIS_BOARD_SIZE - row),
  });
}

function plateProps(side: ThreeMensMorrisSide) {
  return {
    side,
    name: getSideName(side),
    isMe: mySide.value === side,
    active: matchStarted.value && !winner.value && currentSide.value === side,
    winner: winner.value === side,
  };
}

function serializeOnlineState(): ThreeMensMorrisOnlineState {
  return {
    phase: "playing",
    board: board.value.map((line) => [...line]),
    currentSide: currentSide.value,
    winner: winner.value,
    winReason: winReason.value,
    moveLog: [...moveLog.value],
    moveIndex: moveIndex.value,
    lastMove: lastMove.value ? { ...lastMove.value } : null,
    lastFrom: lastFrom.value ? { ...lastFrom.value } : null,
    playerSides: { ...playerSidesMap.value },
  };
}

function applyLocalState(state: ThreeMensMorrisOnlineState) {
  board.value = state.board.map((line) => [...line]);
  currentSide.value = state.currentSide;
  winner.value = state.winner;
  winReason.value = state.winReason;
  moveLog.value = [...state.moveLog];
  moveIndex.value = state.moveIndex;
  lastMove.value = state.lastMove ? { ...state.lastMove } : null;
  lastFrom.value = state.lastFrom ? { ...state.lastFrom } : null;
  playerSidesMap.value = state.playerSides ?? {};
  selected.value = null;
  recall.value = null;
  const selfId = lobbyContext.value?.playerId;
  if (selfId && playerSidesMap.value[selfId]) {
    mySide.value = playerSidesMap.value[selfId];
  }
}

function broadcastOnlineState(kind: Exclude<ThreeMensMorrisOnlineAction["kind"], "undo">) {
  if (!lobbyContext.value?.mp) return;
  lobbyContext.value.mp.sendAction({ kind, state: serializeOnlineState() });
}

function applyPlayingState(state: ThreeMensMorrisOnlineState) {
  applyLocalState(state);
  matchStarted.value = true;
  sessionNotice.value = null;
}

/** orderedIds 为 [先手, 后手]；缺省按加入顺序，仅用于开局前的占位 */
function bindPlayerSides(
  ctx: PlayGameLobbyStartContext,
  orderedIds: string[] = sortPlayGamePlayerIds(ctx.players),
) {
  playerSidesMap.value = buildThreeMensMorrisPlayerSides(orderedIds);
  mySide.value = playerSidesMap.value[ctx.playerId] ?? null;
}

function applyExistingRoomState(ctx: PlayGameLobbyStartContext) {
  const existing = ctx.mp.roomState.value as ThreeMensMorrisOnlineState | null;
  if (existing?.phase === "playing") {
    applyPlayingState(existing);
  }
}

function ensureMultiplayerHandlers(ctx: PlayGameLobbyStartContext) {
  lobbyContext.value = ctx;
  attachFirstMove(ctx.mp);
  bindPlayerSides(ctx);
  applyExistingRoomState(ctx);

  if (multiplayerHandlersReady.value) {
    return;
  }
  multiplayerHandlersReady.value = true;

  ctx.mp.onState((raw: unknown) => {
    const state = raw as ThreeMensMorrisOnlineState;
    if (state?.phase === "playing") {
      undo.clear();
      applyPlayingState(state);
    }
  });

  ctx.mp.onAction((payload: unknown) => {
    const action = payload as ThreeMensMorrisOnlineAction;
    if (action?.kind === "undo") {
      applyRemoteUndo(action);
      return;
    }
    if (
      action?.kind === "place"
      || action?.kind === "move"
      || action?.kind === "surrender"
      || action?.kind === "rematch"
    ) {
      const undoRejected = undo.clear()
        && action.kind !== "surrender"
        && action.kind !== "rematch"
        && currentSide.value === mySide.value;
      applyLocalState(action.state);
      matchStarted.value = true;
      sessionNotice.value = null;
      if (undoRejected) undo.flash(t("playGames.undo.rejected"));
    }
  });

  ctx.mp.onPlayersChange((players: any[]) => {
    if (!lobbyContext.value) return;

    if (players.length === 0) {
      if (ctx.mp.connectionState.value === "reconnecting") return;
      handleSessionEnded(t("threeMensMorris.multiplayer.connectionLost"));
      return;
    }

    // 对局中阵营以局面里的 playerSides 为准，按加入顺序重绑会冲掉交换后的先后手
    if (!matchStarted.value) {
      bindPlayerSides({ ...lobbyContext.value, players });
      return;
    }

    const others = players.filter((player: any) => player.id !== lobbyContext.value?.playerId);
    if (others.length === 0) {
      handleSessionEnded(t("threeMensMorris.multiplayer.opponentLeft"));
    }
  });

  watch(
    () => ctx.mp.connectionState.value,
    (state) => {
      if (!matchStarted.value) return;
      if (state === "reconnecting") {
        sessionNotice.value = t("threeMensMorris.multiplayer.reconnecting");
        return;
      }
      if (state === "connected") {
        if (sessionNotice.value === t("threeMensMorris.multiplayer.reconnecting")) {
          sessionNotice.value = null;
        }
        return;
      }
      if (state === "disconnected") {
        handleSessionEnded(t("threeMensMorris.multiplayer.connectionLost"));
      }
    },
  );
}

function handleSessionEnded(message: string) {
  sessionNotice.value = message;
  matchStarted.value = false;
  winner.value = null;
  winReason.value = null;
  selected.value = null;
  resetFirstMove();
  resetGame();
}

function onRoomReady(ctx: PlayGameLobbyStartContext) {
  ensureMultiplayerHandlers(ctx);
}

function onHostStartGame(ctx: PlayGameLobbyStartContext) {
  if (!ctx.isHost) return;

  ensureMultiplayerHandlers(ctx);
  bindPlayerSides(ctx, drawFirstMoveOrder());
  resetGame();
  ctx.mp.syncState(serializeOnlineState());
  matchStarted.value = true;
  sessionNotice.value = null;
  void recordPlayGamePlay("three-mens-morris");
}

function onLobbyStateChange(state: typeof lobbyState.value) {
  lobbyState.value = state;
}

function onLobbyLeave() {
  matchStarted.value = false;
  lobbyContext.value = null;
  sessionNotice.value = null;
  mySide.value = null;
  playerSidesMap.value = {};
  selected.value = null;
  resetFirstMove();
  resetGame();
}

function handleLeaveAction() {
  if (matchStarted.value) {
    leaveMatch();
    return;
  }
  lobbyRef.value?.leave();
}

function leaveMatch() {
  lobbyContext.value?.mp.leaveRoom();
  onLobbyLeave();
}

async function exitGuard() {
  if (matchStarted.value && !winner.value) {
    const confirmed = await confirm.show({
      title: t("playGames.stage.exitConfirmTitle"),
      message: t("playGames.stage.exitConfirmMessage"),
      confirmText: t("playGames.stage.exit"),
      cancelText: t("common.cancel"),
      type: "danger",
    });
    if (!confirmed) return false;
  }
  if (matchStarted.value) {
    leaveMatch();
  } else if (lobbyState.value.isInRoom) {
    lobbyRef.value?.leave();
  }
  return true;
}

async function handleSurrender() {
  if (!canSurrender.value || !mySide.value) return;

  const confirmed = await confirm.show({
    title: t("threeMensMorris.surrenderConfirmTitle"),
    message: t("threeMensMorris.surrenderConfirmMessage"),
    confirmText: t("threeMensMorris.surrender"),
    cancelText: t("common.cancel"),
    type: "danger",
  });
  if (!confirmed) return;

  undo.clear();
  const next = applyThreeMensMorrisSurrender(serializeOnlineState(), mySide.value);
  applyLocalState(next);
  broadcastOnlineState("surrender");
}

function playRecall(entry: ThreeMensMorrisMoveLogEntry | undefined) {
  if (!entry) return;
  recallSeq += 1;
  recall.value = {
    seq: recallSeq,
    side: entry.side,
    to: { row: entry.row, col: entry.col },
    from: entry.kind === "move" ? { row: entry.fromRow ?? 0, col: entry.fromCol ?? 0 } : null,
  };
  vibratePlayGame(8);
}

function handleUndo() {
  if (!canUndo.value) return;
  const taken = undo.take();
  if (!taken) return;

  const undone = moveLog.value[moveLog.value.length - 1];
  applyLocalState(taken.state);
  playRecall(undone);
  lobbyContext.value?.mp.sendAction({
    kind: "undo",
    undoOf: taken.undoOf,
    state: serializeOnlineState(),
  } satisfies ThreeMensMorrisOnlineAction);
  undo.flash(t("playGames.undo.selfNotice"));
}

function applyRemoteUndo(action: Extract<ThreeMensMorrisOnlineAction, { kind: "undo" }>) {
  if (!undo.accepts(action, moveIndex.value, Boolean(winner.value))) return;
  const undone = moveLog.value[moveLog.value.length - 1];
  undo.clear();
  applyLocalState(action.state);
  playRecall(undone);
  undo.flash(t("playGames.undo.opponentNotice"));
}

function handlePlayAgain() {
  if (!isHost.value || !lobbyContext.value) return;
  bindPlayerSides(lobbyContext.value, drawFirstMoveOrder());
  resetGame();
  lobbyContext.value.mp.syncState(serializeOnlineState());
  void recordPlayGamePlay("three-mens-morris");
}

function resetGame() {
  undo.clear();
  const next = createInitialThreeMensMorrisState(playerSidesMap.value);
  applyLocalState(next);
}

function samePoint(point: ThreeMensMorrisPosition | null, row: number, col: number) {
  return Boolean(point) && point!.row === row && point!.col === col;
}

function isSelected(row: number, col: number) {
  return samePoint(selected.value, row, col);
}

function isLegalTarget(row: number, col: number) {
  return legalTargets.value.some((point) => point.row === row && point.col === col);
}

function isCellInteractive(row: number, col: number) {
  if (!canInteract.value) return false;
  if (gamePhase.value === "placing") {
    return board.value[row]?.[col] === null;
  }
  if (isLegalTarget(row, col)) return true;
  return board.value[row]?.[col] === mySide.value;
}

function handleCellClick(row: number, col: number) {
  if (!canInteract.value || !mySide.value) return;

  const side = mySide.value;

  if (gamePhase.value === "placing") {
    const before = serializeOnlineState();
    const next = applyThreeMensMorrisPlace(before, row, col, side);
    if (!next) return;
    applyLocalState(next);
    undo.record(before, next.moveIndex);
    broadcastOnlineState("place");
    return;
  }

  if (selected.value && isLegalTarget(row, col)) {
    const before = serializeOnlineState();
    const next = applyThreeMensMorrisMove(before, selected.value, { row, col }, side);
    if (!next) return;
    applyLocalState(next);
    undo.record(before, next.moveIndex);
    broadcastOnlineState("move");
    return;
  }

  if (board.value[row]?.[col] === side) {
    selected.value = isSelected(row, col) ? null : { row, col };
    vibratePlayGame(6);
    return;
  }

  selected.value = null;
}

function isRecalledStone(row: number, col: number) {
  return Boolean(recall.value?.from) && samePoint(recall.value!.from, row, col);
}

/**
 * 刚落下 / 刚走到的那颗用带步数的 key，换 key 触发入场动画；
 * 悔棋后上一手（对方那步）不重播入场，只让滑回原点的那颗换 key。
 */
function stoneKey(row: number, col: number) {
  if (recall.value) return isRecalledStone(row, col) ? `r${recall.value.seq}` : "s";
  return samePoint(lastMove.value, row, col) ? `m${moveIndex.value}` : "s";
}

function stoneClasses(row: number, col: number) {
  const side = board.value[row]?.[col];
  const isLast = samePoint(lastMove.value, row, col) && !recall.value;
  const key = `${row}-${col}`;
  return [
    markClass(side === "white" ? "white" : "black"),
    {
      "is-placed": isLast && !lastFrom.value,
      "is-slid": isLast && Boolean(lastFrom.value),
      "is-recalled": isRecalledStone(row, col),
      "is-selected": isSelected(row, col),
      "is-pickable": selectHintVisible.value && side === mySide.value,
      "is-win": winKeys.value.has(key),
      "is-dim": winKeys.value.size > 0 && !winKeys.value.has(key),
    },
  ];
}

function slideStyle(row: number, col: number) {
  if (recall.value) {
    if (!isRecalledStone(row, col)) return undefined;
    return {
      "--dx": recall.value.to.col - col,
      "--dy": recall.value.to.row - row,
    };
  }
  if (!lastFrom.value || !samePoint(lastMove.value, row, col)) return undefined;
  return {
    "--dx": lastFrom.value.col - col,
    "--dy": lastFrom.value.row - row,
  };
}

function slotClasses(row: number, col: number) {
  return {
    "is-placeable": canInteract.value && gamePhase.value === "placing" && board.value[row]?.[col] === null,
    "is-target": isLegalTarget(row, col),
    "is-lifted": isSelected(row, col) || samePoint(lastMove.value, row, col),
  };
}

function clearEndOverlayTimer() {
  if (endOverlayTimer) {
    clearTimeout(endOverlayTimer);
    endOverlayTimer = null;
  }
}

const recordRoomId = computed(() => lobbyContext.value?.roomId ?? "");
const recordEnded = computed(() => Boolean(winner.value));
usePlayGamePlayCount({
  slug: "three-mens-morris",
  active: matchStarted,
  ended: recordEnded,
  roomId: recordRoomId,
});

watch(winner, (next, previous) => {
  clearEndOverlayTimer();
  if (!next) {
    endOverlayVisible.value = false;
    return;
  }
  presetFirstMoveSwap(findPlayGameFirstPlayerId(playerSidesMap.value, "black"));
  endOverlayTimer = setTimeout(() => {
    endOverlayVisible.value = true;
    endOverlayTimer = null;
  }, winLine.value.length ? END_OVERLAY_DELAY_MS : 300);
  if (!previous && mySide.value) {
    vibratePlayGame(next === mySide.value ? [30, 50, 30, 50, 60] : 40);
  }
});

watch(moveIndex, (next, previous) => {
  if (next > previous) vibratePlayGame(10);
});

onBeforeUnmount(clearEndOverlayTimer);
</script>

<style scoped>
.mm-table {
  width: min(100%, 480px);
  margin-inline: auto;
}

.mm-table__layout {
  display: grid;
  gap: 0.5rem;
}

.play-stage .mm-table {
  flex: 1 1 0;
  width: 100%;
  max-width: none;
  min-height: 0;
  container: mm-table / size;
}

.play-stage .mm-table__layout {
  --mm-stack: 10rem;
  width: min(100%, calc((100cqh - var(--mm-stack)) / 1.06));
  height: 100%;
  align-content: center;
  gap: 0.45rem;
  margin-inline: auto;
}

.play-stage .mm-table__board {
  display: grid;
  min-height: 0;
  place-items: center;
  container-type: inline-size;
}

.play-stage .mm-board {
  width: min(100cqw, calc((100cqh - var(--mm-stack)) / 1.06));
}

@container mm-table (min-aspect-ratio: 6 / 5) {
  .play-stage .mm-table__layout {
    width: min(100%, calc(100cqh / 1.06 + 16rem));
    grid-template-columns: minmax(0, 1fr) 15rem;
    grid-template-rows: auto minmax(0, 1fr) auto auto;
    grid-template-areas:
      "board top"
      "board ."
      "board tools"
      "board bottom";
    column-gap: 1rem;
  }

  .play-stage .mm-table__board {
    grid-area: board;
    container-type: size;
  }

  .play-stage .mm-board {
    width: min(100cqw, calc(100cqh / 1.06));
  }

  .mm-table__top {
    grid-area: top;
  }

  .mm-table__bottom {
    grid-area: bottom;
  }

  .mm-toolbar.mm-table__tools {
    grid-area: tools;
    flex-direction: column;
    align-items: stretch;
  }

  .mm-table__tools :deep(.pg-surrender-btn) {
    width: 100%;
  }
}

.mm-board {
  position: relative;
  border-radius: 1.1rem;
  padding: 3%;
  background:
    linear-gradient(145deg, #f6e4c4, #e2bc82 52%, #c99258);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.45),
    inset 0 -2px 0 rgb(92 52 18 / 0.28),
    inset 0 0 0 1px rgb(92 52 18 / 0.28),
    0 22px 44px -18px rgb(80 42 12 / 0.45),
    0 4px 10px -4px rgb(80 42 12 / 0.3);
}

.mm-board__surface {
  position: relative;
  aspect-ratio: 1;
  border-radius: 0.6rem;
  background:
    radial-gradient(ellipse at 50% 42%, rgb(255 248 230 / 0.55), transparent 70%),
    var(--pg-wood, none) center / cover,
    linear-gradient(160deg, #f8ead0, #efd3a4);
  box-shadow:
    inset 0 0 0 1px rgb(92 52 18 / 0.28),
    inset 0 2px 14px rgb(120 72 28 / 0.16);
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.mm-board__lines,
.mm-board__win {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.mm-line {
  fill: none;
  stroke: #5c3318;
  stroke-width: 0.055;
  stroke-linecap: square;
  stroke-linejoin: round;
}

.mm-from {
  fill: rgb(92 52 18 / 0.08);
  stroke: rgb(92 52 18 / 0.45);
  stroke-width: 0.035;
  stroke-dasharray: 0.08 0.06;
}

.mm-board__win line {
  stroke: rgb(180 110 20 / 0.9);
  stroke-width: 0.09;
  stroke-linecap: round;
  stroke-dasharray: 1;
  filter: drop-shadow(0 0 6px rgb(180 110 20 / 0.8));
  animation: mm-line 520ms ease-out 260ms both;
}

/* —— 9 个方格：棋子落在格子中心 —— */
.mm-slots {
  position: absolute;
  inset: 0;
}

.mm-slots.is-locked .mm-slot {
  pointer-events: none;
}

.mm-slot {
  position: absolute;
  top: 0;
  left: 0;
  display: grid;
  width: calc(100% / 3);
  height: calc(100% / 3);
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 0.35rem;
  background: transparent;
  cursor: default;
  transform: translate(calc(var(--col) * 100%), calc(var(--row) * 100%));
  touch-action: manipulation;
}

.mm-slot.is-lifted {
  z-index: 3;
}

.mm-slot.is-placeable,
.mm-slot.is-target,
.mm-slots:not(.is-locked) .mm-slot:has(.is-pickable),
.mm-slots:not(.is-locked) .mm-slot:has(.is-selected) {
  cursor: pointer;
}

.mm-slot:focus-visible {
  outline: 3px solid rgb(107 62 34 / 0.85);
  outline-offset: -8%;
}

@media (hover: hover) {

  .mm-slots:not(.is-locked) .mm-slot.is-placeable:hover .mm-mark--hint {
    opacity: 0.42;
  }

  .mm-slots:not(.is-locked) .mm-mark.is-pickable:hover {
    transform: translateY(-4%) scale(1.04);
  }
}

/* 黑方红叉、白方绿圈。走法仍按黑白双方，只换图形 */
.mm-mark {
  --size: 0.68;
  display: block;
  width: calc(var(--size) * 100%);
  height: calc(var(--size) * 100%);
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 100%;
  transition:
    transform 180ms ease,
    filter 180ms ease,
    opacity 300ms ease;
}

.mm-mark--x {
  background-color: #e11d2e;
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M24 24 L76 76 M76 24 L24 76' fill='none' stroke='%23000' stroke-width='14' stroke-linecap='round'/%3E%3C/svg%3E");
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M24 24 L76 76 M76 24 L24 76' fill='none' stroke='%23000' stroke-width='14' stroke-linecap='round'/%3E%3C/svg%3E");
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
  -webkit-mask-size: 100% 100%;
  mask-size: 100% 100%;
}

.mm-mark--o {
  background-color: #16a34a;
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='32' fill='none' stroke='%23000' stroke-width='14'/%3E%3C/svg%3E");
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='32' fill='none' stroke='%23000' stroke-width='14'/%3E%3C/svg%3E");
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
  -webkit-mask-size: 100% 100%;
  mask-size: 100% 100%;
}

.mm-mark.is-placed {
  animation: mm-drop 300ms cubic-bezier(0.3, 0.9, 0.4, 1.2) both;
}

.mm-mark.is-slid,
.mm-mark.is-recalled {
  animation: mm-slide 380ms cubic-bezier(0.25, 0.9, 0.35, 1) both;
}

.mm-mark--ghost {
  position: absolute;
  inset: 16%;
  width: auto;
  height: auto;
  pointer-events: none;
  animation: mm-lift 360ms ease-in forwards;
}

.mm-mark.is-pickable {
  animation: mm-breathe 1.8s ease-in-out infinite;
}

.mm-mark.is-selected {
  transform: translateY(-6%) scale(1.08);
  filter: drop-shadow(0 0 6px rgb(180 110 20 / 0.95)) drop-shadow(0 8px 8px rgb(80 42 12 / 0.35));
  animation: none;
}

.mm-mark.is-win {
  filter: drop-shadow(0 0 8px rgb(180 110 20 / 0.95));
  animation: mm-win 900ms ease-in-out 3;
}

.mm-mark.is-dim {
  opacity: 0.45;
}

.mm-mark--hint {
  opacity: 0;
  pointer-events: none;
}

.mm-slot.is-target .mm-mark--hint {
  opacity: 0.45;
}

.mm-table :deep(.pg-plate__avatar .pg-stone) {
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.mm-table :deep(.pg-plate__avatar .pg-stone--black) {
  background-image: none;
  background-color: #e11d2e;
  box-shadow: none;
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M24 24 L76 76 M76 24 L24 76' fill='none' stroke='%23000' stroke-width='14' stroke-linecap='round'/%3E%3C/svg%3E");
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M24 24 L76 76 M76 24 L24 76' fill='none' stroke='%23000' stroke-width='14' stroke-linecap='round'/%3E%3C/svg%3E");
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
  -webkit-mask-size: 86% 86%;
  mask-size: 86% 86%;
}

.mm-table :deep(.pg-plate__avatar .pg-stone--white) {
  background-image: none;
  background-color: #16a34a;
  box-shadow: none;
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='32' fill='none' stroke='%23000' stroke-width='14'/%3E%3C/svg%3E");
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='32' fill='none' stroke='%23000' stroke-width='14'/%3E%3C/svg%3E");
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
  -webkit-mask-size: 86% 86%;
  mask-size: 86% 86%;
}

.mm-toolbar > :deep(div) {
  padding-top: 0;
}

/* —— 面板里手中余子 —— */
.mm-hand {
  display: inline-flex;
  gap: 0.2rem;
}

.mm-hand__stone {
  width: 0.95rem;
  height: 0.95rem;
  transition:
    opacity 260ms ease,
    transform 260ms ease;
}

.mm-hand__stone.is-used {
  opacity: 0.18;
  transform: scale(0.8);
}

.mm-record-mark {
  width: 0.85rem;
  height: 0.85rem;
  margin-top: 0.15rem;
  flex-shrink: 0;
}

.mm-toast {
  position: absolute;
  bottom: 0.6rem;
  left: 50%;
  z-index: 5;
  max-width: 92%;
  border-radius: 999px;
  background: rgb(15 23 42 / 0.82);
  padding: 0.3rem 0.85rem;
  color: #fff;
  font-size: 0.75rem;
  font-weight: 600;
  text-align: center;
  transform: translateX(-50%);
  pointer-events: none;
}

.mm-toast-enter-active,
.mm-toast-leave-active {
  transition:
    opacity 200ms ease,
    transform 200ms ease;
}

.mm-toast-enter-from,
.mm-toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 6px);
}

.mm-record-enter-active {
  transition:
    opacity 240ms ease,
    transform 240ms ease;
}

.mm-record-enter-from {
  opacity: 0;
  transform: translateY(-6px);
}

@keyframes mm-drop {
  0% {
    opacity: 0;
    transform: translateY(-18%) scale(1.3);
  }

  70% {
    opacity: 1;
  }

  100% {
    transform: none;
  }
}

@keyframes mm-lift {
  from {
    opacity: 0.9;
    transform: none;
  }

  to {
    opacity: 0;
    transform: translateY(-18%) scale(1.3);
  }
}

/* 位移单位换算：translate 百分比相对棋子自身，一格 = 1 / --size 个棋子宽 */
@keyframes mm-slide {
  from {
    transform: translate(calc(var(--dx) * 100% / var(--size)), calc(var(--dy) * 100% / var(--size))) scale(1.08);
  }

  85% {
    transform: scale(1.04);
  }

  to {
    transform: none;
  }
}

@keyframes mm-breathe {

  0%,
  100% {
    filter: brightness(1);
  }

  50% {
    filter: brightness(1.18);
  }
}

@keyframes mm-win {

  0%,
  100% {
    transform: none;
  }

  50% {
    transform: scale(1.08);
  }
}

@keyframes mm-line {
  from {
    stroke-dashoffset: 1;
  }

  to {
    stroke-dashoffset: 0;
  }
}

@media (prefers-reduced-motion: reduce) {

  .mm-mark.is-placed,
  .mm-mark.is-slid,
  .mm-mark.is-recalled,
  .mm-mark.is-pickable,
  .mm-mark.is-win,
  .mm-board__win line {
    animation: none;
  }

  .mm-mark--ghost {
    display: none;
  }
}
</style>
