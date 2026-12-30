import { buildJieqiAssetUrls } from "~/utils/jieqi-assets";

/** 移动端触感反馈；桌面端与无权限的 WebView 静默 */
export function vibratePlayGame(pattern: number | number[]) {
  if (!import.meta.client || typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // 部分 WebView 无权限时会抛错
  }
}

export function playGamePrefersReducedMotion() {
  if (!import.meta.client || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * 五子棋、三子棋、方块消除复用揭棋放在 R2 的原木贴图。
 * R2 域名未配置时返回空对象，样式回退到 CSS 渐变木色。
 */
export function buildPlayGameWoodStyle(r2Domain?: string | null): Record<string, string> {
  const urls = buildJieqiAssetUrls(r2Domain);
  if (!urls) return {};
  return {
    "--pg-wood": `url("${urls.boardWood}")`,
    "--pg-rosewood": `url("${urls.frameWood}")`,
  };
}
