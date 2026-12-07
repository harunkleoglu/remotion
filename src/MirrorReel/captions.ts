// Altyazılar. Her satırın başlangıç/bitiş zamanı (saniye), seslendirmedeki
// konuşma bölümlerinin ses dalgasından ölçülen sınırlarıdır.
//
// ÖNEMLİ: Metinler sahne akışına göre yazılmıştır. Seslendirmede söylenen
// cümleler farklıysa yalnızca `text` alanlarını değiştirmen yeterli; uzun
// satırlar otomatik olarak 2-3 kelimelik kısa altyazılara bölünür.
export type Cue = {start: number; end: number; text: string};

export const CUES: Cue[] = [
	{start: 0.0, end: 2.83, text: 'Aynada kendini çok beğeniyorsun…'},
	{start: 3.23, end: 5.0, text: 'Peki fotoğrafta neden'},
	{start: 5.28, end: 6.05, text: 'tuhaf görünüyorsun?'},
	{start: 6.97, end: 10.03, text: 'Her gün aynaya bakarak hazırlanıyoruz'},
	{start: 10.44, end: 13.75, text: 'Ama hiçbir yüz tam simetrik değil'},
	{start: 14.12, end: 16.43, text: 'Kaş, ben, gülüş: küçük farklar'},
	{start: 17.48, end: 23.32, text: 'Ayna yüzünü ters çevrilmiş gösterir, fotoğraf ise başkalarının gördüğü hali'},
	{start: 23.79, end: 27.81, text: 'Yani bütün asimetriler yer değiştirir'},
	{start: 28.36, end: 32.74, text: 'Beyin en sık gördüğü yüzü daha doğal bulur'},
	{start: 33.12, end: 36.79, text: 'Buna tanıdıklık etkisi denir'},
	{start: 37.09, end: 41.35, text: 'Biz ayna hâlimizi, arkadaşlarımız gerçek hâlimizi seviyor'},
	{start: 41.81, end: 44.58, text: 'Yani fotoğraftaki sen tuhaf değilsin'},
	{start: 44.87, end: 47.93, text: 'Sadece henüz alışık olmadığın sensin'},
];

export type Chunk = {start: number; end: number; text: string};

const MAX_WORDS = 3;

// Uzun satırı kısa parçalara böler, süreyi karakter sayısına göre paylaştırır.
export const buildChunks = (cues: Cue[]): Chunk[] => {
	const out: Chunk[] = [];
	for (const cue of cues) {
		const words = cue.text.split(/\s+/).filter(Boolean);
		const groups: string[] = [];
		for (let i = 0; i < words.length; i += MAX_WORDS) {
			groups.push(words.slice(i, i + MAX_WORDS).join(' '));
		}
		// Tek kelimelik son parçayı bir öncekiyle birleştir.
		if (groups.length > 1 && groups[groups.length - 1].split(' ').length === 1) {
			const last = groups.pop() as string;
			groups[groups.length - 1] += ' ' + last;
		}
		const total = groups.reduce((a, g) => a + g.length, 0);
		let t = cue.start;
		for (const g of groups) {
			const d = ((cue.end - cue.start) * g.length) / total;
			out.push({start: t, end: t + d, text: g});
			t += d;
		}
	}
	return out;
};
