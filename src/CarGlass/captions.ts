// Altyazılar: metin seslendirmenin transkriptinden, zamanlar ses dalgasındaki
// konuşma bölümlerinden. *yıldızlı* kelimeler vurgulanır. Uzun satırlar
// otomatik olarak en fazla 4 kelimelik gruplara bölünür.
export type Cue = {start: number; end: number; text: string};

export const CUES: Cue[] = [
	{start: 0.0, end: 4.09, text: 'Araba camlarındaki bu *siyah* *noktaları* silmeye çalışsan bile *silemezsin!*'},
	{start: 4.47, end: 7.32, text: 'Çünkü onlar camın üzerine *kalıcı* olarak işleniyor.'},
	{start: 7.93, end: 12.38, text: 'Peki neden *mühendisler* neredeyse her arabanın camına bu *deseni* ekliyor?'},
	{start: 12.87, end: 16.37, text: 'Her şey otomobil camlarının üretildiği *fabrikada* başlıyor.'},
	{start: 16.77, end: 23.52, text: 'Cam, *yüksek* *sıcaklıklarda* şekillendirilirken siyah bölgeler şeffaf bölgelere göre daha *fazla* *ısı* emiyor.'},
	{start: 23.85, end: 27.35, text: 'Bu sıcaklık farkı ise görüntüde *bozulmalara* yol açabiliyor.'},
	{start: 27.76, end: 30.4, text: 'Mühendisler buna oldukça *basit* bir *çözüm* bulmuş:'},
	{start: 30.64, end: 32.41, text: '*Giderek* *küçülen* siyah *noktalar!*'},
	{start: 32.65, end: 35.02, text: 'Bu noktalar sıcaklık geçişini *yumuşatıyor.*'},
	{start: 35.37, end: 39.94, text: 'Kenardaki siyah *şerit* ise camı tutan *yapıştırıcıyı* *güneş* *ışınlarından* koruyor.'},
	{start: 40.28, end: 46.02, text: 'Yani yıllardır gördüğün o basit desenin arkasında aslında *iki* farklı *mühendislik* *çözümü* var!'},
	{start: 46.33, end: 49.0, text: 'Peki sen bu noktaların ne işe *yaradığını* *sanıyordun?*'},
	{start: 49.28, end: 50.04, text: '*Yorumlara* *yaz!*'},
	{start: 50.39, end: 55.85, text: 'Bugün yeni bir şey öğrendiysen *beğen,* sıradan şeylerin *sıra* *dışı* hikâyeleri için *abone* *ol!*'},
];

export type Chunk = {start: number; end: number; words: {w: string; hi: boolean}[]};

const MAX_WORDS = 4;

export const buildChunks = (cues: Cue[]): Chunk[] => {
	const out: Chunk[] = [];
	for (const cue of cues) {
		const words = cue.text.split(/\s+/).filter(Boolean).map((w) => ({w: w.replace(/\*/g, ''), hi: w.startsWith('*')}));
		const n = Math.ceil(words.length / MAX_WORDS);
		const per = Math.ceil(words.length / n); // eşit dağıt (ör. 9 kelime → 3+3+3)
		const groups: typeof words[] = [];
		for (let i = 0; i < words.length; i += per) groups.push(words.slice(i, i + per));
		const len = (g: typeof words) => g.reduce((a, x) => a + x.w.length + 1, 0);
		const total = groups.reduce((a, g) => a + len(g), 0);
		let t = cue.start;
		for (const g of groups) {
			const d = ((cue.end - cue.start) * len(g)) / total;
			out.push({start: t, end: t + d, words: g});
			t += d;
		}
	}
	return out;
};
