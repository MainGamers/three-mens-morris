import { watch,useI18n } from "#imports";
import { computed, ref, shallowRef } from "vue";
import type { PlayGameLobbyStartContext } from "~/composables/usePlayGameLobby";
import {
  isPlayGameFirstMove,
  orderPlayGamePlayersByFirstMove,
  sortPlayGamePlayerIds,
  swapPlayGameFirstMove,
  type PlayGameFirstMove,
  type PlayGameFirstMoveAction,
} from "~/utils/play-game-first-move";

type PlayGameMultiplayer = PlayGameLobbyStartContext["mp"];

/**
 * 双人对战的先后手设置：房主选择，对手只读。
 * 值是房主 / 对手的语义（host / guest），选项文案按各自视角显示成「我先手 / 对方先手」。
 */
export function usePlayGameFirstMove(options: { firstSideName: () => string }) {
  const { t } = useI18n();
  const firstMove = ref<PlayGameFirstMove>("random");
  /** 当前值来自「对局结束后自动交换」，房主手动改过就清掉 */
  const swapped = ref(false);
  const mp = shallowRef<PlayGameMultiplayer | null>(null);

  // 不用页面的 lobbyState.isHost：它经 watch 回传，onPlayersChange 回调里会滞后一拍
  const isHost = computed(() => {
    const selfId = mp.value?.playerId.value;
    if (!selfId) return false;
    return sortPlayGamePlayerIds(mp.value.players.value)[0] === selfId;
  });

  const selfValue = computed<PlayGameFirstMove>(() => (isHost.value ? "host" : "guest"));
  const opponentValue = computed<PlayGameFirstMove>(() => (isHost.value ? "guest" : "host"));

  const pickerOptions = computed(() => [
    { value: "random", label: t("playGames.firstMove.random") },
    { value: selfValue.value, label: t("playGames.firstMove.self") },
    { value: opponentValue.value, label: t("playGames.firstMove.opponent") },
  ]);

  const hint = computed(() => {
    const side = options.firstSideName();
    let base = t("playGames.firstMove.hint.random");
    if (firstMove.value === selfValue.value) base = t("playGames.firstMove.hint.self", { side });
    else if (firstMove.value === opponentValue.value) base = t("playGames.firstMove.hint.opponent", { side });
    return swapped.value ? `${base} · ${t("playGames.firstMove.hint.swapped")}` : base;
  });

  function broadcast() {
    if (!isHost.value || !mp.value) return;
    mp.value.sendAction({
      kind: "first-move",
      firstMove: firstMove.value,
      swapped: swapped.value,
    } satisfies PlayGameFirstMoveAction);
  }

  function select(value: string) {
    if (!isHost.value || !isPlayGameFirstMove(value) || value === firstMove.value) return;
    firstMove.value = value;
    swapped.value = false;
    broadcast();
  }

  function attach(next: PlayGameMultiplayer) {
    if (mp.value === next) return;
    mp.value = next;

    next.onAction((payload: unknown) => {
      const action = payload as PlayGameFirstMoveAction | null;
      if (action?.kind !== "first-move" || isHost.value || !isPlayGameFirstMove(action.firstMove)) return;
      firstMove.value = action.firstMove;
      swapped.value = action.swapped === true;
    });

    // action 不落库：对手新加入或重连后由房主补发一次
    next.onPlayersChange(() => broadcast());
  }

  /** 开局 / 再来一局时调用：按设置排出 [先手, 后手]，random 在这里掷定 */
  function drawPlayerOrder(): string[] {
    return orderPlayGamePlayersByFirstMove(mp.value?.players.value ?? [], firstMove.value);
  }

  /** 对局结束后把下一局预设为交换先后手，房主仍可手动改 */
  function presetSwap(lastFirstPlayerId: string | undefined) {
    if (!isHost.value || !lastFirstPlayerId || !mp.value) return;
    firstMove.value = swapPlayGameFirstMove(lastFirstPlayerId, mp.value.players.value);
    swapped.value = true;
    broadcast();
  }

  function reset() {
    firstMove.value = "random";
    swapped.value = false;
  }

  return {
    firstMove,
    pickerOptions,
    hint,
    select,
    attach,
    drawPlayerOrder,
    presetSwap,
    reset,
  };
}
