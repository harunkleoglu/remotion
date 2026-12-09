// Tüm zamanlar SANİYE cinsindendir; seslendirmedeki (public/door/voiceover.mp3)
// konuşma bölümlerinin ses dalgasından ölçülen sınırlarına göre yerleştirilmiştir.
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const AUDIO_SECONDS = 54.99;
export const DURATION_IN_FRAMES = Math.ceil(AUDIO_SECONDS * FPS);
export const sec = (s: number) => Math.round(s * FPS);

export const SCENES = {
	hook: {from: 0, to: 4.59}, // "Hiç bir odaya girip… dediğin oldu mu?"
	story: {from: 4.59, to: 8.92}, // "Daha az önce aklındaydı. Sonra kapıdan geçtin… ve gitti."
	name: {from: 8.92, to: 13.41}, // "…psikolojide bir adı var: kapı eşiği etkisi."
	explain: {from: 13.41, to: 32.79}, // bağlam, yeni ortam, erişilemez
	solve: {from: 32.79, to: 40.64}, // geri dönünce hatırlarsın
	final: {from: 40.64, to: AUDIO_SECONDS}, // sadece bir kapı + CTA + döngü
} as const;
export type SceneKey = keyof typeof SCENES;

export const C = {
	accent: '#ffcf5a',
	warm: '#ffb86b', // mutfak ışığı
	cool: '#9cc3e6', // salon ışığı
	thought: '#fff6e6',
	ink: '#1b1612',
};
export const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif';
