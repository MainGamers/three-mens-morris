/** R2 `play-games/jieqi/{version}/`，素材由 admin/scripts/play-games/jieqi/build-assets.mjs 生成 */
export const JIEQI_ASSET_VERSION = "v3";

export const JIEQI_GLYPH_FONT_FAMILY = "MGs Jieqi Glyph";

export type JieqiSoundName =
  | "select"
  | "move"
  | "capture"
  | "check"
  | "invalid"
  | "start"
  | "win"
  | "lose";

export const JIEQI_SOUND_NAMES: JieqiSoundName[] = [
  "select",
  "move",
  "capture",
  "check",
  "invalid",
  "start",
  "win",
  "lose",
];

export interface JieqiAssetUrls {
  boardWood: string;
  frameWood: string;
  glyphFont: string;
  soundBase: string;
}

export function buildJieqiAssetUrls(r2Domain?: string | null): JieqiAssetUrls | null {
  const domain = String(r2Domain ?? "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
  if (!domain) return null;
  const base = `https://${domain}/play-games/jieqi/${JIEQI_ASSET_VERSION}`;
  return {
    boardWood: `${base}/textures/board-wood.webp`,
    frameWood: `${base}/textures/frame-rosewood.webp`,
    glyphFont: `${base}/fonts/jieqi-glyphs.woff2`,
    soundBase: `${base}/sfx`,
  };
}

