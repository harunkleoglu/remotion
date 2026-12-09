// Tüm zamanlar SANİYE cinsindendir; seslendirmedeki (public/bitflip/voiceover.mp3)
// konuşma bölümlerinin ses dalgasından ölçülen sınırlarına göre yerleştirilmiştir.
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const AUDIO_SECONDS = 73.64;
export const DURATION_IN_FRAMES = Math.ceil(AUDIO_SECONDS * FPS);
export const sec = (s: number) => Math.round(s * FPS);

export const SCENES = {
	number: {from: 0, to: 7.29}, // "2003 yılında… 4.096 oy ortaya çıktı."
	investigation: {from: 7.29, to: 13.66}, // bilgisayar hatası + "Dünya'nın bile dışında"
	machine: {from: 13.66, to: 33.42}, // ipucu, 0/1, 2^12, "veri nasıl değişebilir?"
	space: {from: 33.42, to: 46.12}, // kozmik parçacıklar, sağanak, iniş
	bit: {from: 46.12, to: 53.57}, // tek parçacık, tek bit, BIT FLIP
	reveal: {from: 53.57, to: 61.74}, // kanıtlanamadı / mümkün
	final: {from: 61.74, to: AUDIO_SECONDS}, // soru + CTA + döngü
} as const;
export type SceneKey = keyof typeof SCENES;

export const C = {
	accent: '#ffcf5a', // sıcak sarı
	phosphor: '#8dffb0', // CRT fosfor yeşili
	cool: '#7fb6d9',
	copper: '#d08a4c',
	atmo: '#5aa8ff',
	particle: '#cfe6ff',
};
export const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif';
export const MONO = '"IBM Plex Mono", "Courier New", monospace';
