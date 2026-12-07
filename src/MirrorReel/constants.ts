// Tüm zamanlamalar SANİYE cinsindendir ve seslendirmedeki (voiceover.mp3)
// doğal duraklamalara göre hizalanmıştır. Seslendirme 48,2 sn sürer.
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const AUDIO_SECONDS = 48.2;
export const DURATION_IN_FRAMES = Math.ceil(AUDIO_SECONDS * FPS);

export const sec = (s: number) => Math.round(s * FPS);

// Sahne sınırları (saniye). Ses dalgasındaki duraklamalar:
// 3.2 · 10.4 · 17.5 · 28.3 · 41.8
export const SCENES = {
  hook: { from: 0, to: 3.2 },
  prep: { from: 3.2, to: 10.4 },
  compare: { from: 10.4, to: 17.5 },
  flip: { from: 17.5, to: 28.3 },
  brain: { from: 28.3, to: 41.8 },
  outro: { from: 41.8, to: AUDIO_SECONDS },
} as const;

export type SceneKey = keyof typeof SCENES;

export const COLORS = {
  ink: '#05070c',
  wallDeep: '#0b1420',
  wall: '#14263a',
  warm: '#ffb36b',
  warmSoft: '#ffd6a3',
  cool: '#7fd4ff',
  accent: '#ffd54a',
  danger: '#ff5a6e',
  ok: '#5dfc9f',
  text: '#ffffff',
};

export const SERIF = '"Playfair Display", Georgia, serif';
export const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif';
