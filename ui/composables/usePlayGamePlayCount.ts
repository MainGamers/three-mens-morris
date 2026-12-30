import { useState,watch,useAuth } from "#imports";
import type { Ref } from "vue";
import { submitPlayGamePlayCount } from "~/utils/play-game-record";

/** 扫雷把当前难度交给右侧榜单。用 useState，避免插槽跨不过 provide。 */
export function usePlayGameLeaderboardBoard(slug: string) {
  return useState<string>(`play-game-leaderboard-board:${slug}`, () => "");
}

/**
 * 对战终局给已登录玩家记一次游玩。
 * 只在「对局进行中」看到过未结束状态之后，才在终局提交，避免中途进房看到结局也加一次。
 */
export function usePlayGamePlayCount(options: {
  slug: string;
  active: Ref<boolean>;
  ended: Ref<boolean>;
  roomId?: Ref<string>;
}) {
  const { status } = useAuth();
  let epoch = 0;
  let pendingKey = "";
  let submittedKey = "";

  function makeKey() {
    epoch += 1;
    const room = options.roomId?.value || "local";
    return `${room}:${epoch}:${Date.now()}`;
  }

  watch([options.active, options.ended, status], () => {
    if (!options.active.value) {
      pendingKey = "";
      return;
    }
    if (!options.ended.value) {
      if (!pendingKey) pendingKey = makeKey();
      return;
    }
    if (status.value === "loading") return;
    if (status.value !== "authenticated") {
      pendingKey = "";
      return;
    }
    if (!pendingKey || pendingKey === submittedKey) return;
    const eventKey = pendingKey;
    submittedKey = eventKey;
    pendingKey = "";
    void submitPlayGamePlayCount(options.slug, eventKey);
  });
}
