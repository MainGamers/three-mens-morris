<script setup lang="ts">
import { TrophyIcon } from "@heroicons/vue/24/solid";

defineProps<{
  side: "black" | "white";
  name: string;
  isMe?: boolean;
  active?: boolean;
  winner?: boolean;
}>();
</script>

<template>
  <div class="pg-plate" :class="{ 'is-active': active, 'is-winner': winner }">
    <span class="pg-plate__avatar" aria-hidden="true">
      <span class="pg-stone" :class="`pg-stone--${side}`"></span>
      <TrophyIcon v-if="winner" class="pg-plate__trophy"></TrophyIcon>
    </span>
    <div class="pg-plate__info">
      <p class="pg-plate__name">
        <span class="truncate">{{ name }}</span>
        <span v-if="isMe" class="pg-plate__you">{{ $t('playGames.player.you') }}</span>
      </p>
      <p class="pg-plate__status" :class="{ 'is-visible': active }" :aria-hidden="active ? undefined : 'true'">
        <span class="pg-plate__pulse" aria-hidden="true"></span>
        {{ $t('playGames.player.toMove') }}
      </p>
    </div>
    <div v-if="$slots.default" class="pg-plate__extra">
      <slot></slot>
    </div>
  </div>
</template>

<style scoped>
.pg-plate {
  display: flex;
  min-height: 3rem;
  align-items: center;
  gap: 0.65rem;
  border: 1px solid rgb(var(--mgs-border));
  border-radius: 0.9rem;
  background: rgb(var(--mgs-bg-elevated));
  padding: 0.4rem 0.7rem 0.4rem 0.45rem;
  transition:
    border-color 220ms ease,
    box-shadow 220ms ease;
}

.pg-plate.is-active {
  border-color: rgb(217 119 6 / 0.65);
  box-shadow:
    0 0 0 3px rgb(245 158 11 / 0.16),
    0 8px 22px -14px rgb(180 83 9 / 0.7);
}

.pg-plate.is-winner {
  border-color: rgb(234 179 8 / 0.8);
  background:
    linear-gradient(100deg, rgb(254 243 199 / 0.7), transparent 70%),
    rgb(var(--mgs-bg-elevated));
}

html.dark .pg-plate.is-winner {
  background:
    linear-gradient(100deg, rgb(234 179 8 / 0.16), transparent 70%),
    rgb(var(--mgs-bg-elevated));
}

.pg-plate__avatar {
  position: relative;
  display: grid;
  width: 2.15rem;
  height: 2.15rem;
  flex-shrink: 0;
  place-items: center;
}

.pg-plate__avatar .pg-stone {
  width: 100%;
  height: 100%;
}

.pg-plate__trophy {
  position: absolute;
  right: -0.3rem;
  bottom: -0.25rem;
  width: 1.05rem;
  height: 1.05rem;
  color: #eab308;
  filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.35));
  animation: pg-plate-trophy 520ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

.pg-plate__info {
  display: grid;
  min-width: 0;
  flex: 1 1 auto;
  gap: 0.05rem;
}

.pg-plate__name {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.4rem;
  margin: 0;
  color: rgb(var(--mgs-text-primary));
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.2;
}

.pg-plate__you {
  flex-shrink: 0;
  border-radius: 999px;
  background: rgb(217 119 6 / 0.14);
  padding: 0.05rem 0.45rem;
  color: rgb(180 83 9);
  font-size: 0.7rem;
  font-weight: 700;
}

html.dark .pg-plate__you,
html.dark .pg-plate__status {
  color: rgb(252 211 77);
}

.pg-plate__status {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin: 0;
  color: rgb(180 83 9);
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1.2;
  opacity: 0;
  transform: translateY(2px);
  transition:
    opacity 200ms ease,
    transform 200ms ease;
}

.pg-plate__status.is-visible {
  opacity: 1;
  transform: none;
}

.pg-plate__pulse {
  position: relative;
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: currentColor;
}

.pg-plate__pulse::after {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: currentColor;
  animation: pg-plate-pulse 1.4s ease-out infinite;
  content: "";
}

.pg-plate__extra {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.25rem;
  color: rgb(var(--mgs-text-muted));
  font-size: 0.78rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

@keyframes pg-plate-pulse {
  0% {
    opacity: 0.7;
    transform: scale(1);
  }

  100% {
    opacity: 0;
    transform: scale(2.6);
  }
}

@keyframes pg-plate-trophy {
  from {
    opacity: 0;
    transform: scale(0.2) rotate(-30deg);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {

  .pg-plate__pulse::after,
  .pg-plate__trophy {
    animation: none;
  }
}
</style>
