// Tüm zamanlar SANİYE cinsindendir ve seslendirmedeki (public/car/voiceover.mp3)
// konuşma bölümlerinin ses dalgasından ölçülen sınırlarına göre yerleştirilmiştir.
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const AUDIO_SECONDS = 56.11;
export const DURATION_IN_FRAMES = Math.ceil(AUDIO_SECONDS * FPS);
export const sec = (s: number) => Math.round(s * FPS);

// Sahne sınırları (konuşma bölümlerinin başlangıçlarına oturur)
export const SCENES = {
	hook: {from: 0, to: 4.47}, // "silemezsin!"
	story: {from: 4.47, to: 12.87}, // "kalıcı olarak işleniyor" + "Peki neden…"
	factory: {from: 12.87, to: 23.85}, // fabrika + ısı emme
	reveal: {from: 23.85, to: 35.37}, // bozulma → küçülen noktalar
	uv: {from: 35.37, to: 40.28}, // yapıştırıcı + UV
	finale: {from: 40.28, to: AUDIO_SECONDS}, // iki çözüm + etkileşim + döngü
} as const;
export type SceneKey = keyof typeof SCENES;

export const C = {
	ink: '#04060a',
	sky: '#7cc4ff',
	sun: '#fff1c4',
	warm: '#ffb45c',
	fire: '#ff6a1a',
	accent: '#ffd23f',
	cool: '#6fd3ff',
	uv: '#b46bff',
	danger: '#ff4d5e',
	ok: '#53f59a',
	frit: '#0b0b0d',
};
export const SERIF = '"Playfair Display", Georgia, serif';
export const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif';
