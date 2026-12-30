<script setup lang="ts">
import {context} from "#imports"
defineProps<{slug:string}>()
</script>
<template><div class="play-stage dark" :data-theme="context.theme">
<div class="play-game-stage play-stage__board" style="height:100%"><slot></slot></div>
<details v-if="$slots.info"><summary>{{ $t('playGames.stage.info') }}</summary><slot name="info"></slot></details>
</div></template>


<style scoped>
.play-stage {
  --pg-bg-0: #0e1014;
  --pg-bg-1: #16181d;
  --pg-bg-2: #2a303a;
  --pg-ink: #e8eaef;
  --pg-ink-soft: #c5cad3;
  --pg-ink-muted: #8b93a1;
  --pg-line: rgb(148 163 184 / 0.55);
  --pg-line-strong: #cbd5e1;
  --pg-surface: #1c2028;
  --pg-surface-2: #2a303a;
  --pg-surface-3: #3a4250;
  --pg-sheen: rgb(255 255 255 / 0.05);
  --pg-accent-fill: #e8eaef;
  --pg-accent-fill-hover: #ffffff;
  --pg-accent-ink: #14181f;
  --pg-chip-accent-bg: rgb(148 163 184 / 0.22);
  --pg-chip-accent-ink: #f8fafc;
  --pg-tab-bg: rgb(71 85 105 / 0.78);
  --pg-tab-ink: #f8fafc;
  --mgs-bg-base: 14 16 20;
  --mgs-bg-elevated: 32 36 46;
  --mgs-bg-sunken: 18 20 26;
  --mgs-bg-overlay: 14 16 20;
  --mgs-border: 90 99 114;
  --mgs-border-strong: 148 163 184;
  --mgs-text-primary: 232 234 239;
  --mgs-text-secondary: 197 202 211;
  --mgs-text-muted: 139 147 161;
  --mgs-primary: 203 213 225;
  --mgs-primary-hover: 241 245 249;
  --mgs-float-bg: rgb(28 32 40 / 0.96);
  --mgs-float-border: var(--pg-line);
  --mgs-float-shadow: 0 18px 40px rgb(0 0 0 / 0.45);
  --pg-ivory: var(--pg-ink);
  --pg-gold: var(--pg-line);
  --pg-ghost-bg: color-mix(in srgb, var(--pg-bg-0) 45%, transparent);
  --pg-ghost-hover: color-mix(in srgb, var(--pg-surface-3) 78%, transparent);
  position: relative;
  display: flex;
  height: 100%;
  min-height: 0;
  flex-direction: column;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 50% 42%, var(--pg-bg-2) 0%, var(--pg-bg-1) 46%, var(--pg-bg-0) 100%);
  color: var(--pg-ink);
  color-scheme: dark;
  padding:
    env(safe-area-inset-top, 0px)
    env(safe-area-inset-right, 0px)
    env(safe-area-inset-bottom, 0px)
    env(safe-area-inset-left, 0px);
}

.play-stage[data-theme="jieqi"] {
  --pg-bg-0: #120c09;
  --pg-bg-1: #24160f;
  --pg-bg-2: #4a2c18;
  --pg-ink: #f6e7cf;
  --pg-ink-soft: #dcc4a4;
  --pg-ink-muted: #b09474;
  --pg-line: rgb(212 168 90 / 0.72);
  --pg-line-strong: #f0d48a;
  --pg-surface: #2c1a10;
  --pg-surface-2: #3a2416;
  --pg-surface-3: #5a3820;
  --pg-sheen: rgb(255 214 150 / 0.08);
  --pg-accent-fill: #e4c27a;
  --pg-accent-fill-hover: #f0d48a;
  --pg-accent-ink: #2a1608;
  --pg-chip-accent-bg: rgb(120 72 18 / 0.55);
  --pg-chip-accent-ink: #ffe7a8;
  --pg-tab-bg: rgb(120 72 18 / 0.72);
  --pg-tab-ink: #fff1d0;
  --mgs-bg-base: 22 14 9;
  --mgs-bg-elevated: 54 32 18;
  --mgs-bg-sunken: 28 16 10;
  --mgs-bg-overlay: 22 14 9;
  --mgs-border: 122 78 42;
  --mgs-border-strong: 176 124 62;
  --mgs-text-primary: 245 232 210;
  --mgs-text-secondary: 220 196 164;
  --mgs-text-muted: 176 148 116;
  --mgs-primary: 212 160 64;
  --mgs-primary-hover: 232 196 110;
  --mgs-float-bg: rgb(48 28 16 / 0.96);
}

/* 五子棋、三子棋、方块消除：原木房间。棋盘用更浅的木色 */
.play-stage[data-theme="gomoku"],
.play-stage[data-theme="morris"],
.play-stage[data-theme="arcade"] {
  color-scheme: dark;
  --pg-bg-0: #1a120c;
  --pg-bg-1: #3d2918;
  --pg-bg-2: #7a5430;
  --pg-ink: #f8edd9;
  --pg-ink-soft: #e4d0b0;
  --pg-ink-muted: #c4a47c;
  --pg-line: rgb(214 176 120 / 0.55);
  --pg-line-strong: #f0d7a8;
  --pg-surface: #2c1c12;
  --pg-surface-2: #3d2818;
  --pg-surface-3: #5c3c24;
  --pg-sheen: rgb(255 220 170 / 0.08);
  --pg-accent-fill: #e8c48a;
  --pg-accent-fill-hover: #f6ddb0;
  --pg-accent-ink: #2a1a0e;
  --pg-chip-accent-bg: rgb(180 120 50 / 0.28);
  --pg-chip-accent-ink: #fff1d4;
  --pg-tab-bg: rgb(122 78 36 / 0.85);
  --pg-tab-ink: #fff6e6;
  --mgs-bg-base: 26 18 12;
  --mgs-bg-elevated: 61 40 24;
  --mgs-bg-sunken: 36 24 16;
  --mgs-bg-overlay: 26 18 12;
  --mgs-border: 140 100 60;
  --mgs-border-strong: 214 176 120;
  --mgs-text-primary: 248 237 217;
  --mgs-text-secondary: 228 208 176;
  --mgs-text-muted: 196 164 124;
  --mgs-primary: 232 196 138;
  --mgs-primary-hover: 246 221 176;
  --mgs-float-bg: rgb(44 28 18 / 0.96);
}

.play-stage[data-theme="tide"] {
  color-scheme: dark;
  --pg-bg-0: #07141c;
  --pg-bg-1: #0c2430;
  --pg-bg-2: #1c5560;
  --pg-ink: #e7f4f6;
  --pg-ink-soft: #c5dde2;
  --pg-ink-muted: #8eacb6;
  --pg-line: rgb(214 176 106 / 0.55);
  --pg-line-strong: #f0d7a2;
  --pg-surface: #102833;
  --pg-surface-2: #163643;
  --pg-surface-3: #245566;
  --pg-sheen: rgb(180 230 230 / 0.06);
  --pg-accent-fill: #e6b15a;
  --pg-accent-fill-hover: #f3d09a;
  --pg-accent-ink: #2a1c0a;
  --pg-chip-accent-bg: rgb(180 120 40 / 0.28);
  --pg-chip-accent-ink: #ffe7b8;
  --pg-tab-bg: rgb(28 78 92 / 0.9);
  --pg-tab-ink: #f3fbff;
  --mgs-bg-base: 7 20 28;
  --mgs-bg-elevated: 16 48 60;
  --mgs-bg-sunken: 8 24 32;
  --mgs-bg-overlay: 7 20 28;
  --mgs-border: 70 110 124;
  --mgs-border-strong: 214 176 106;
  --mgs-text-primary: 231 244 246;
  --mgs-text-secondary: 197 221 226;
  --mgs-text-muted: 142 172 182;
  --mgs-primary: 230 177 90;
  --mgs-primary-hover: 243 208 154;
  --mgs-float-bg: rgb(12 32 42 / 0.96);
}

.play-stage[data-theme="field"] {
  --pg-bg-0: #0d160c;
  --pg-bg-1: #162414;
  --pg-bg-2: #24381c;
  --pg-ink: #e8f6d8;
  --pg-ink-soft: #c6deaf;
  --pg-ink-muted: #8eae78;
  --pg-line: rgb(166 206 92 / 0.7);
  --pg-line-strong: #d4f57a;
  --pg-surface: #182816;
  --pg-surface-2: #23401c;
  --pg-surface-3: #315628;
  --pg-sheen: rgb(190 230 120 / 0.08);
  --pg-accent-fill: #c6e86a;
  --pg-accent-fill-hover: #ddf5a0;
  --pg-accent-ink: #14210c;
  --pg-chip-accent-bg: rgb(120 160 48 / 0.35);
  --pg-chip-accent-ink: #f3ffd4;
  --pg-tab-bg: rgb(74 117 44 / 0.85);
  --pg-tab-ink: #f3ffd4;
  --mgs-bg-base: 13 22 12;
  --mgs-bg-elevated: 36 64 28;
  --mgs-bg-sunken: 20 34 16;
  --mgs-bg-overlay: 13 22 12;
  --mgs-border: 90 122 58;
  --mgs-border-strong: 182 214 110;
  --mgs-text-primary: 232 246 216;
  --mgs-text-secondary: 198 222 175;
  --mgs-text-muted: 142 174 120;
  --mgs-primary: 198 232 106;
  --mgs-primary-hover: 221 245 160;
  --mgs-float-bg: rgb(24 40 22 / 0.96);
}

.play-stage[data-theme="grove"] {
  --pg-bg-0: #08140e;
  --pg-bg-1: #102418;
  --pg-bg-2: #1a3a28;
  --pg-ink: #e5f6ea;
  --pg-ink-soft: #b7dcc4;
  --pg-ink-muted: #7eae90;
  --pg-line: rgb(90 168 112 / 0.72);
  --pg-line-strong: #9ddead;
  --pg-surface: #10281c;
  --pg-surface-2: #173628;
  --pg-surface-3: #1f4a34;
  --pg-sheen: rgb(160 220 170 / 0.07);
  --pg-accent-fill: #f0b429;
  --pg-accent-fill-hover: #ffd36a;
  --pg-accent-ink: #2a1c06;
  --pg-chip-accent-bg: rgb(240 180 41 / 0.22);
  --pg-chip-accent-ink: #ffe7a8;
  --pg-tab-bg: rgb(46 122 72 / 0.85);
  --pg-tab-ink: #f3fff6;
  --mgs-bg-base: 8 20 14;
  --mgs-bg-elevated: 31 74 52;
  --mgs-bg-sunken: 16 40 28;
  --mgs-bg-overlay: 8 20 14;
  --mgs-border: 70 130 90;
  --mgs-border-strong: 157 222 173;
  --mgs-text-primary: 229 246 234;
  --mgs-text-secondary: 183 220 196;
  --mgs-text-muted: 126 174 144;
  --mgs-primary: 240 180 41;
  --mgs-primary-hover: 255 211 106;
  --mgs-float-bg: rgb(16 40 28 / 0.96);
}

.play-stage__body {
  position: relative;
  display: flex;
  min-height: 0;
  flex: 1 1 auto;
}

.play-stage__column {
  display: flex;
  min-width: 0;
  min-height: 0;
  flex: 1 1 auto;
  flex-direction: column;
}

.play-stage__margin {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.65rem;
  min-height: 2.6rem;
  padding: 0.45rem 0.75rem 0.15rem;
}

.play-stage__ghost {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  min-height: 2rem;
  border: 1px solid var(--pg-line);
  border-radius: 999px;
  background: var(--pg-ghost-bg);
  padding: 0 0.8rem;
  color: var(--pg-ink);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  white-space: nowrap;
}

.play-stage__ghost:hover {
  border-color: var(--pg-line-strong);
  background: var(--pg-ghost-hover);
}

.play-stage__name {
  min-width: 0;
  flex: 1;
  margin: 0;
  overflow: hidden;
  color: var(--pg-ink);
  font-size: 0.95rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.play-stage__board {
  position: relative;
  isolation: isolate;
  display: flex;
  min-width: 0;
  min-height: 0;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  gap: 0.45rem;
  overflow: hidden;
  padding: 0.2rem 0.65rem 0.55rem;
}

.play-stage :deep(.pg-chip) {
  border-color: var(--pg-line);
  border-radius: 999px;
  background: color-mix(in srgb, var(--pg-bg-0) 55%, transparent);
  color: var(--pg-ink);
}

.play-stage :deep(.pg-chip--accent) {
  border-color: var(--pg-line-strong);
  background: var(--pg-chip-accent-bg);
  color: var(--pg-chip-accent-ink);
}

.play-stage :deep(.pg-chip--muted) {
  border-color: color-mix(in srgb, var(--pg-line) 45%, transparent);
  background: color-mix(in srgb, var(--pg-bg-0) 35%, transparent);
  color: var(--pg-ink-soft);
}

.play-stage__rail {
  position: relative;
  display: flex;
  width: 18rem;
  min-width: 0;
  min-height: 0;
  flex-shrink: 0;
  flex-direction: column;
  overflow: visible;
  border-left: 1px solid var(--pg-line);
  background:
    linear-gradient(180deg, var(--pg-sheen), transparent 2.5rem),
    linear-gradient(90deg, var(--pg-surface-2), var(--pg-surface) 18%, var(--pg-bg-1));
  color: var(--pg-ink);
  box-shadow: inset 10px 0 24px rgb(0 0 0 / 0.18);
}

.play-stage__rail.is-collapsed {
  width: 0;
  overflow: hidden;
  border-left-width: 0;
  visibility: hidden;
}

.play-stage__latch {
  position: absolute;
  top: 50%;
  left: 0;
  z-index: 3;
  display: inline-flex;
  width: 1.65rem;
  height: 2.6rem;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--pg-line);
  border-radius: 999px;
  background: var(--pg-surface-2);
  color: var(--pg-ink);
  transform: translate(-50%, -50%);
}

.play-stage__latch:hover {
  background: var(--pg-surface-3);
  color: var(--pg-ink);
}

.play-stage__switch {
  display: flex;
  flex-shrink: 0;
  gap: 0.25rem;
  margin: 0.7rem 0.75rem 0.15rem;
  padding: 0.2rem;
  border-radius: 999px;
  background: rgb(0 0 0 / 0.35);
}

.play-stage__tab {
  min-height: 2rem;
  flex: 1;
  border: 0;
  border-radius: 999px;
  background: transparent;
  padding: 0 0.6rem;
  color: var(--pg-ink-soft);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.play-stage__tab[aria-selected="true"] {
  background: var(--pg-tab-bg);
  color: var(--pg-tab-ink);
}

.play-stage__panel {
  min-height: 0;
  flex: 1 1 auto;
  overflow: auto;
  padding: 0.65rem 0.85rem 0.9rem;
  -webkit-user-select: text;
  user-select: text;
}

.play-stage__panel.is-tabbed :deep(h2) {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.play-stage__panel :deep(ol) {
  max-height: none;
}

.play-stage__panel :deep(.mgs-rank-row) {
  border-bottom-color: color-mix(in srgb, var(--pg-line) 35%, transparent);
}

.play-stage__panel :deep(.mgs-rank-row:hover) {
  background: color-mix(in srgb, var(--pg-line-strong) 12%, transparent);
}

.play-stage__handle,
.play-stage__backdrop {
  display: none;
}

.play-stage__rail.is-collapsed ~ .play-stage__handle {
  display: inline-flex;
}

.play-stage__handle {
  position: absolute;
  top: 0.45rem;
  right: 0;
  z-index: 22;
  align-items: center;
  justify-content: center;
  min-width: 2.35rem;
  min-height: 5.5rem;
  border: 1px solid var(--pg-line);
  border-right: 0;
  border-radius: 0.7rem 0 0 0.7rem;
  background: linear-gradient(180deg, var(--pg-surface-3), var(--pg-surface));
  padding: 0.75rem 0.3rem;
  color: var(--pg-ink);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  writing-mode: vertical-rl;
}

.play-stage__body:has(> .play-stage__rail.is-collapsed) .play-stage__margin {
  padding-right: 2.75rem;
}

.play-stage__backdrop {
  position: absolute;
  inset: 0;
  z-index: 24;
  border: 0;
  background: rgb(0 0 0 / 0.55);
}

.play-stage__dialog {
  position: absolute;
  inset: 0;
  z-index: 40;
  display: grid;
  place-items: center;
  padding: 1rem;
}

.play-stage__dialog-backdrop {
  position: absolute;
  inset: 0;
  border: 0;
  background: rgb(0 0 0 / 0.62);
}

.play-stage__dialog-panel {
  position: relative;
  z-index: 1;
  display: flex;
  width: min(100%, 28rem);
  max-height: min(80dvh, 36rem);
  flex-direction: column;
  border: 1px solid var(--pg-line);
  border-radius: 0.85rem;
  background:
    radial-gradient(ellipse at 50% 0%, var(--pg-sheen), transparent 8rem),
    var(--pg-surface);
  color: var(--pg-ink);
  box-shadow: 0 24px 50px rgb(0 0 0 / 0.45);
  -webkit-user-select: text;
  user-select: text;
}

.play-stage__dialog-head {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem 0.85rem 0.35rem;
}

.play-stage__dialog-title {
  margin: 0;
  color: var(--pg-ink);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.play-stage__dialog-body {
  min-height: 0;
  overflow: auto;
  padding: 0.35rem 1rem 1.1rem;
}

@media (max-width: 1023px) {
  .play-stage__rail,
  .play-stage__rail.is-collapsed {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    z-index: 25;
    width: min(18rem, calc(100% - 2.75rem));
    overflow: hidden;
    border-left: 1px solid var(--pg-line);
    visibility: hidden;
    transform: translateX(100%);
  }

  .play-stage__rail.is-expanded {
    overflow: visible;
    visibility: visible;
    transform: none;
  }

  .play-stage__body:has(> .play-stage__rail:not(.is-expanded)) .play-stage__margin {
    padding-right: 2.75rem;
  }

  .play-stage__rail:not(.is-expanded) ~ .play-stage__handle {
    display: inline-flex;
  }

  .play-stage__rail.is-expanded ~ .play-stage__handle {
    display: none;
  }

  .play-stage__rail.is-expanded ~ .play-stage__backdrop {
    display: block;
  }
}

@media (prefers-reduced-motion: reduce) {
  .play-stage__rail,
  .play-stage__handle {
    transition: none;
  }
}

/* 舞台带 dark 后，共用按钮会落到站点的琥珀色。这里改回当前游戏的强调色。 */
.play-stage :deep(.pg-tool-btn:hover),
.play-stage :deep(.pg-mode-picker__chip:hover) {
  border-color: var(--pg-line-strong);
}

.play-stage :deep(.pg-tool-btn[aria-pressed="true"]),
.play-stage :deep(.pg-mode-picker__chip.is-active) {
  border-color: var(--pg-line-strong);
  background: var(--pg-chip-accent-bg);
  color: var(--pg-chip-accent-ink);
}

.play-stage :deep(.pg-plate.is-active) {
  border-color: var(--pg-line-strong);
  box-shadow:
    0 0 0 3px var(--pg-chip-accent-bg),
    0 8px 22px -14px rgb(0 0 0 / 0.45);
}

.play-stage :deep(.pg-end-replay),
.play-stage :deep(.pg-start-btn),
.play-stage :deep(.dark\:bg-amber-400) {
  background-color: var(--pg-accent-fill);
  color: var(--pg-accent-ink);
}

.play-stage :deep(.pg-end-replay:hover),
.play-stage :deep(.pg-start-btn:hover),
.play-stage :deep(.dark\:bg-amber-400:hover),
.play-stage :deep(.dark\:hover\:bg-amber-300:hover) {
  background-color: var(--pg-accent-fill-hover);
  color: var(--pg-accent-ink);
}

.play-stage :deep(.dark\:bg-amber-500\/10),
.play-stage :deep(.dark\:bg-amber-500\/15),
.play-stage :deep(.dark\:bg-amber-500\/20) {
  background-color: var(--pg-chip-accent-bg);
}

.play-stage :deep(.dark\:text-amber-100),
.play-stage :deep(.dark\:text-amber-200),
.play-stage :deep(.dark\:border-amber-400),
.play-stage :deep(.dark\:border-amber-400\/50) {
  color: var(--pg-chip-accent-ink);
  border-color: var(--pg-line-strong);
}
</style>
