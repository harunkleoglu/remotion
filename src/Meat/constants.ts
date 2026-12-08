// Tüm zamanlar SANİYE cinsindendir; seslendirmedeki (public/meat/voiceover.mp3)
// konuşma bölümlerinin ses dalgasından ölçülen sınırlarına göre yerleştirilmiştir.
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const AUDIO_SECONDS = 62.43;
export const DURATION_IN_FRAMES = Math.ceil(AUDIO_SECONDS * FPS);
export const sec = (s: number) => Math.round(s * FPS);

export const SCENES = {
	hook: {from: 0, to: 9.22}, // aynı et + soru + geri sarma
	butcher: {from: 9.22, to: 12.9}, // "Her şey kıyma makinesine girmesiyle değişiyor."
	surface: {from: 12.9, to: 17.92}, // bakteriler dış yüzeyde
	grind: {from: 17.92, to: 27.77}, // kıyma + karışma + köftenin merkezi
	cook: {from: 27.77, to: 49.39}, // pişirme + termometre + USDA + renk
	finale: {from: 49.39, to: AUDIO_SECONDS}, // fark + soru + döngü
} as const;
export type SceneKey = keyof typeof SCENES;

export const C = {
	accent: '#ffd23f',
	danger: '#ff4d5e',
	ok: '#53f59a',
	cool: '#6fd3ff',
	heat: '#ff7a1a',
	bact: '#6fe3c1',
};
export const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif';
