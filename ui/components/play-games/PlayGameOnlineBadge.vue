<script setup lang="ts">
import { PowerIcon } from "@heroicons/vue/24/solid";

defineProps<{
  label?: string;
}>();

const emit = defineEmits<{
  leave: [];
}>();
</script>

<template>
  <div class="play-game-online-badge" role="group" :aria-label="label || $t('playGames.multiplayer.online')">
    <span class="play-game-online-badge__dot" aria-hidden="true"></span>
    <span class="play-game-online-badge__label" aria-hidden="true">{{ label || $t('playGames.multiplayer.online') }}</span>
    <button type="button" class="play-game-online-badge__power" :title="$t('playGames.multiplayer.exitOnline')"
      :aria-label="$t('playGames.multiplayer.exitOnline')" @click="emit('leave')">
      <PowerIcon class="h-3.5 w-3.5"></PowerIcon>
    </button>
  </div>
</template>

<style scoped>
.play-game-online-badge {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.4rem;
  white-space: nowrap;
  border-radius: 9999px;
  border: 1px solid rgb(255 255 255 / 0.45);
  background: rgb(255 255 255 / 0.58);
  padding: 0.2rem 0.3rem 0.2rem 0.4rem;
  box-shadow: 0 4px 14px rgb(15 23 42 / 0.16);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.play-game-online-badge__dot {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 9999px;
  background: #16a34a;
  box-shadow: 0 0 0 2px rgb(22 163 74 / 0.25);
}

.play-game-online-badge__label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #1e293b;
  white-space: nowrap;
}

@media (max-width: 640px) {
  .play-game-online-badge__label {
    display: none;
  }
}

.play-game-online-badge__power {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.65rem;
  height: 1.65rem;
  border-radius: 9999px;
  border: 1px solid rgb(254 202 202 / 0.85);
  background: rgb(254 242 242 / 0.75);
  color: #dc2626;
  transition: background-color 160ms ease, border-color 160ms ease;
}

.play-game-online-badge__power:hover {
  border-color: #f87171;
  background: rgb(254 226 226 / 0.9);
}

html.dark .play-game-online-badge {
  border-color: rgb(148 163 184 / 0.35);
  background: rgb(15 23 42 / 0.48);
  box-shadow: 0 4px 14px rgb(2 6 23 / 0.35);
}

html.dark .play-game-online-badge__label {
  color: #f1f5f9;
}

html.dark .play-game-online-badge__power {
  border-color: rgb(248 113 113 / 0.45);
  background: rgb(127 29 29 / 0.45);
  color: #fecaca;
}

html.dark .play-game-online-badge__power:hover {
  background: rgb(185 28 28 / 0.55);
}

@media (max-width: 640px) {
  .play-game-online-badge {
    gap: 0.3rem;
    padding: 0.2rem 0.25rem 0.2rem 0.45rem;
  }

  .play-game-online-badge__label {
    font-size: 0.6875rem;
  }

  .play-game-online-badge__power {
    width: 1.5rem;
    height: 1.5rem;
  }
}
</style>
