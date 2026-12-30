import { onScopeDispose, ref, shallowRef } from "vue";

const NOTICE_DURATION_MS = 2600;

/** 悔棋动作：state 为撤回后的局面，undoOf 为被撤回那步走完后的 moveIndex */
export interface PlayGameUndoAction<S> {
  kind: "undo";
  undoOf: number;
  state: S;
}

/**
 * 联机棋类悔棋：只能撤回自己刚走的一步，且对方尚未行棋。
 *
 * 服务端只转发 action、不做裁决，所以并发靠双方本地校验：
 * - 接收方仅在本地 moveIndex 仍等于 undoOf 且对局未结束时才接受悔棋，否则说明对方已经落子，直接忽略；
 * - 悔棋方随后会收到对方基于旧局面的落子，整盘覆盖后两端重新一致，并提示悔棋未生效。
 *
 * 快照只保留一层：恢复出的局面不带快照，悔棋后双方都要再走一步才能再悔。
 */
export function usePlayGameUndo<S>() {
  const snapshot = shallowRef<{ state: S; undoOf: number } | null>(null);
  const notice = ref<string | null>(null);
  let undoInFlight = false;
  let noticeTimer: ReturnType<typeof setTimeout> | null = null;

  function record(before: S, undoOf: number) {
    snapshot.value = { state: before, undoOf };
    undoInFlight = false;
  }

  /** 返回清除前是否有刚发出、尚未被对方后续动作确认的悔棋 */
  function clear() {
    const wasInFlight = undoInFlight;
    snapshot.value = null;
    undoInFlight = false;
    return wasInFlight;
  }

  function isAvailable(moveIndex: number) {
    return snapshot.value?.undoOf === moveIndex;
  }

  function take() {
    const current = snapshot.value;
    snapshot.value = null;
    undoInFlight = Boolean(current);
    return current;
  }

  function accepts(action: PlayGameUndoAction<S>, localMoveIndex: number, ended: boolean) {
    return !ended && action.undoOf === localMoveIndex;
  }

  function flash(message: string) {
    if (noticeTimer) clearTimeout(noticeTimer);
    notice.value = message;
    noticeTimer = setTimeout(() => {
      notice.value = null;
      noticeTimer = null;
    }, NOTICE_DURATION_MS);
  }

  onScopeDispose(() => {
    if (noticeTimer) clearTimeout(noticeTimer);
  });

  return { notice, record, clear, isAvailable, take, accepts, flash };
}
