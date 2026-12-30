<script setup lang="ts">
import { computed,watch,useI18n } from "#imports";

import {
  usePlayGameLobby,
  type PlayGameLobbyStartContext,
} from "~/composables/usePlayGameLobby";
import { ClipboardDocumentIcon } from "@heroicons/vue/24/outline";

const props = withDefaults(
  defineProps<{
    playGameSlug: string;
    maxPlayers?: number;
    minPlayers?: number;
    roomQueryKey?: string;
    title?: string;
    /** 对局开始后关闭联机面板 */
    matchStarted?: boolean;
    /** inline：嵌入流式布局；overlay：仅覆盖父级游戏区（relative） */
    variant?: "inline" | "overlay";
  }>(),
  {
    maxPlayers: 2,
    minPlayers: undefined,
    roomQueryKey: "room",
    matchStarted: false,
    variant: "overlay",
  },
);

const emit = defineEmits<{
  start: [PlayGameLobbyStartContext];
  leave: [];
  "room-ready": [PlayGameLobbyStartContext];
  "state-change": [
    payload: {
      isInRoom: boolean;
      isHost: boolean;
      playerCount: number;
      maxPlayers: number;
      canStart: boolean;
      waitingForPlayers: boolean;
    },
  ];
}>();

const { t } = useI18n();

const minPlayers = computed(() => props.minPlayers ?? props.maxPlayers);
const isOverlay = computed(() => props.variant === "overlay");
const showOverlay = computed(() => isOverlay.value && !props.matchStarted);

const lobby = usePlayGameLobby(() => props.playGameSlug, {
  maxPlayers: props.maxPlayers,
  minPlayers: minPlayers.value,
  roomQueryKey: props.roomQueryKey,
});

const statusHint = computed(() => {
  if (lobby.isReconnecting.value) {
    return t("playGames.lobby.reconnecting");
  }
  if (lobby.isConnecting.value) {
    return t("playGames.lobby.connecting");
  }
  if (lobby.waitingForPlayers.value) {
    return t("playGames.lobby.needMorePlayers", {
      current: lobby.sortedPlayers.value.length,
      max: props.maxPlayers,
    });
  }
  if (lobby.isHost.value) {
    return t("playGames.lobby.hostCanStart");
  }
  return t("playGames.lobby.waitHostStart");
});

function handleStart() {
  const ctx = lobby.buildStartContext();
  if (!ctx || !lobby.canStart.value) return;
  emit("start", ctx);
}

function handleLeave() {
  lobby.leaveRoom();
  emit("leave");
}

function emitStateChange() {
  emit("state-change", {
    isInRoom: lobby.isInRoom.value,
    isHost: lobby.isHost.value,
    playerCount: lobby.sortedPlayers.value.length,
    maxPlayers: props.maxPlayers,
    canStart: lobby.canStart.value,
    waitingForPlayers: lobby.waitingForPlayers.value,
  });
}

watch(
  [
    () => lobby.isInRoom.value,
    () => lobby.isHost.value,
    () => lobby.sortedPlayers.value.length,
    () => lobby.canStart.value,
    () => lobby.waitingForPlayers.value,
  ],
  emitStateChange,
  { immediate: true },
);

watch(
  () => lobby.isInRoom.value,
  (inRoom) => {
    if (!inRoom) return;
    const ctx = lobby.buildStartContext();
    if (ctx) emit("room-ready", ctx);
  },
  { immediate: true },
);

defineExpose({ leave: handleLeave, start: handleStart });
</script>

<template>
  <div
    v-if="showOverlay"
    class="play-game-lobby-overlay"
    role="dialog"
    aria-modal="false"
  >
    <div class="play-game-lobby-overlay__backdrop" aria-hidden="true" />

    <div class="mgs-float play-game-lobby-overlay__panel">
        <template v-if="!lobby.showRoomPanel.value">
          <header class="mb-4 space-y-1">
            <h2 class="text-lg font-bold text-slate-950 dark:text-white sm:text-xl">
              {{ title || $t('playGames.lobby.title') }}
            </h2>
            <p class="text-sm leading-6 text-slate-600 dark:text-slate-300">
              {{ $t('playGames.lobby.createHint', { max: maxPlayers }) }}
            </p>
          </header>

          <p
            v-if="lobby.errorMessage.value"
            class="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
          >
            {{ lobby.errorMessage.value }}
          </p>

          <div class="space-y-4">
            <button
              type="button"
              class="w-full rounded-md bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
              :disabled="lobby.busy.value"
              @click="lobby.createRoom()"
            >
              {{ $t('playGames.lobby.createRoom') }}
            </button>

            <div class="flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-slate-400">
              <span class="h-px flex-1 bg-stone-200 dark:bg-slate-700" />
              <span>{{ $t('playGames.lobby.orJoin') }}</span>
              <span class="h-px flex-1 bg-stone-200 dark:bg-slate-700" />
            </div>

            <div class="flex gap-2">
              <input
                v-model="lobby.joinRoomInput.value"
                type="text"
                class="min-w-0 flex-1 rounded-md border border-stone-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                :placeholder="$t('playGames.lobby.roomIdPlaceholder')"
                @keyup.enter="lobby.joinRoom()"
              >
              <button
                type="button"
                class="shrink-0 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 transition hover:border-amber-300 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                :disabled="lobby.busy.value || !lobby.joinRoomInput.value.trim()"
                @click="lobby.joinRoom()"
              >
                {{ $t('playGames.lobby.joinRoom') }}
              </button>
            </div>
          </div>

          <p class="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
            {{ $t('playGames.lobby.subtitle', { current: 0, max: maxPlayers }) }}
          </p>

          <div v-if="$slots.footer" class="mt-4 border-t border-stone-200 pt-3 dark:border-slate-700">
            <slot name="footer" />
          </div>
        </template>

        <template v-else>
          <header class="mb-3">
            <h2 class="text-lg font-bold text-slate-950 dark:text-white sm:text-xl">
              {{ title || $t('playGames.lobby.title') }}
            </h2>
            <p class="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{{ statusHint }}</p>
          </header>

          <p
            v-if="lobby.errorMessage.value"
            class="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
          >
            {{ lobby.errorMessage.value }}
          </p>

          <div class="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{{ $t('playGames.multiplayer.roomId') }}</span>
              <code class="font-mono font-semibold text-slate-900 dark:text-white">{{ lobby.mp.roomId.value }}</code>
            </div>
            <div class="flex flex-wrap gap-2">
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 transition hover:border-amber-300 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                @click="lobby.copyShareLink()"
              >
                <ClipboardDocumentIcon class="h-3.5 w-3.5" />
                {{ lobby.linkCopied.value ? $t('playGames.lobby.linkCopied') : $t('playGames.lobby.copyLink') }}
              </button>
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 transition hover:border-amber-300 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                @click="lobby.copyRoomId()"
              >
                <ClipboardDocumentIcon class="h-3.5 w-3.5" />
                {{ lobby.roomIdCopied.value ? $t('playGames.lobby.roomIdCopied') : $t('playGames.lobby.copyRoomId') }}
              </button>
            </div>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              {{ $t('playGames.lobby.shareKeepAliveHint') }}
            </p>
          </div>

          <ul class="mt-3 flex flex-wrap gap-2">
            <li
              v-for="(slot, index) in lobby.playerSlots.value"
              :key="index"
              class="rounded-full px-2.5 py-1 text-xs font-medium"
              :class="slot
                ? (slot.connectionStatus === 'disconnected'
                  ? 'bg-stone-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  : 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-100')
                : 'bg-stone-100 text-slate-400 dark:bg-slate-800'"
            >
              <span v-if="slot">
                {{ slot.name }}
                <span v-if="slot.id === lobby.mp.playerId.value">({{ $t('playGames.lobby.you') }})</span>
                <span v-if="slot.connectionStatus === 'disconnected'"> · {{ $t('playGames.lobby.playerOffline') }}</span>
              </span>
              <span v-else>{{ $t('playGames.lobby.emptySlot') }}</span>
            </li>
          </ul>

          <div class="mt-4 space-y-3 border-t border-stone-200 pt-4 dark:border-slate-700">
            <div v-if="$slots.settings">
              <slot
                name="settings"
                :is-host="lobby.isHost.value"
                :player-count="lobby.sortedPlayers.value.length"
                :max-players="maxPlayers"
                :min-players="minPlayers"
              />
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                class="rounded-md border border-stone-300 px-3 py-1.5 text-sm font-semibold text-red-700 transition hover:border-red-400 hover:bg-red-50 dark:border-slate-600 dark:text-red-300 dark:hover:bg-red-500/10"
                @click="handleLeave"
              >
                {{ $t('playGames.lobby.leaveRoom') }}
              </button>
              <button
                v-if="lobby.isHost.value"
                type="button"
                class="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40 dark:bg-amber-400 dark:text-slate-950"
                :disabled="!lobby.canStart.value"
                @click="handleStart"
              >
                {{ $t('playGames.lobby.startGame') }}
              </button>
            </div>
          </div>

          <div v-if="$slots.footer" class="mt-3 border-t border-stone-200 pt-3 dark:border-slate-700">
            <slot name="footer" />
          </div>
        </template>
    </div>
  </div>

  <div v-else-if="!isOverlay && !lobby.showRoomPanel.value" class="space-y-3">
    <p class="text-sm text-slate-600 dark:text-slate-300">
      {{ $t('playGames.lobby.createHint', { max: maxPlayers }) }}
    </p>
    <div class="flex flex-col gap-2 sm:flex-row">
      <button
        type="button"
        class="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 dark:bg-amber-400 dark:text-slate-950"
        :disabled="lobby.busy.value"
        @click="lobby.createRoom()"
      >
        {{ $t('playGames.lobby.createRoom') }}
      </button>
      <div class="flex min-w-0 flex-1 gap-2">
        <input
          v-model="lobby.joinRoomInput.value"
          type="text"
          class="min-w-0 flex-1 rounded-md border border-stone-200 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
          :placeholder="$t('playGames.lobby.roomIdPlaceholder')"
          @keyup.enter="lobby.joinRoom()"
        >
        <button
          type="button"
          class="rounded-md border px-3 py-2 text-sm font-semibold disabled:opacity-50 dark:border-slate-600"
          :disabled="lobby.busy.value || !lobby.joinRoomInput.value.trim()"
          @click="lobby.joinRoom()"
        >
          {{ $t('playGames.lobby.joinRoom') }}
        </button>
      </div>
    </div>
  </div>

  <section
    v-else-if="!isOverlay && lobby.showRoomPanel.value && !matchStarted"
    class="rounded-lg border border-stone-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
  >
    <p class="text-sm font-semibold text-slate-900 dark:text-slate-100">{{ statusHint }}</p>
    <div class="mt-2 space-y-2 text-sm text-slate-600 dark:text-slate-300">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span>{{ $t('playGames.multiplayer.roomId') }}</span>
        <code class="font-mono font-semibold">{{ lobby.mp.roomId.value }}</code>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-md border border-stone-300 px-2.5 py-1 text-xs font-medium dark:border-slate-600"
          @click="lobby.copyShareLink()"
        >
          <ClipboardDocumentIcon class="h-3.5 w-3.5" />
          {{ lobby.linkCopied.value ? $t('playGames.lobby.linkCopied') : $t('playGames.lobby.copyLink') }}
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-md border border-stone-300 px-2.5 py-1 text-xs font-medium dark:border-slate-600"
          @click="lobby.copyRoomId()"
        >
          <ClipboardDocumentIcon class="h-3.5 w-3.5" />
          {{ lobby.roomIdCopied.value ? $t('playGames.lobby.roomIdCopied') : $t('playGames.lobby.copyRoomId') }}
        </button>
      </div>
      <p class="text-xs text-slate-500 dark:text-slate-400">
        {{ $t('playGames.lobby.shareKeepAliveHint') }}
      </p>
    </div>
    <ul class="mt-2 flex flex-wrap gap-2">
      <li
        v-for="(slot, index) in lobby.playerSlots.value"
        :key="index"
        class="rounded-full px-2.5 py-1 text-xs"
        :class="slot
          ? (slot.connectionStatus === 'disconnected'
            ? 'bg-stone-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
            : 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-100')
          : 'bg-stone-100 text-slate-400 dark:bg-slate-800'"
      >
        <span v-if="slot">
          {{ slot.name }}
          <span v-if="slot.connectionStatus === 'disconnected'"> · {{ $t('playGames.lobby.playerOffline') }}</span>
        </span>
        <span v-else>{{ $t('playGames.lobby.emptySlot') }}</span>
      </li>
    </ul>
    <div class="mt-3 space-y-3">
      <div v-if="$slots.settings">
        <slot
          name="settings"
          :is-host="lobby.isHost.value"
          :player-count="lobby.sortedPlayers.value.length"
          :max-players="maxPlayers"
          :min-players="minPlayers"
        />
      </div>
      <div class="flex gap-2">
        <button type="button" class="rounded-md border px-3 py-1.5 text-sm font-semibold text-red-700 dark:border-slate-600 dark:text-red-300" @click="handleLeave">
          {{ $t('playGames.lobby.leaveRoom') }}
        </button>
        <button
          v-if="lobby.isHost.value"
          type="button"
          class="rounded-md bg-slate-950 px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-40 dark:bg-amber-400 dark:text-slate-950"
          :disabled="!lobby.canStart.value"
          @click="handleStart"
        >
          {{ $t('playGames.lobby.startGame') }}
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.play-game-lobby-overlay {
  position: absolute;
  inset: 0;
  z-index: 24;
  display: grid;
  place-items: center;
  padding: 1rem;
  overflow: auto;
}

.play-game-lobby-overlay__backdrop {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(4px);
}

.play-game-lobby-overlay__panel {
  position: relative;
  z-index: 1;
  width: min(100%, 26rem);
  max-height: min(100%, 36rem);
  overflow: auto;
  padding: 1.15rem 1.25rem;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.22);
}
</style>
