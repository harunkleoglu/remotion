// Altyazılar. Her satırın başlangıç/bitiş zamanı (saniye), seslendirmedeki
// konuşma bölümlerinin ses dalgasından ölçülen sınırlarıdır.
//
// Metinler seslendirmenin transkriptinden alınmıştır. Uzun satırlar otomatik
// olarak 2-3 kelimelik kısa altyazılara bölünür.
export type Cue = {start: number; end: number; text: string};

export const CUES: Cue[] = [
	{start: 0.0, end: 2.83, text: 'Aynada kendini çok beğenip fotoğraf çekildiğinde'},
	{start: 3.23, end: 5.0, text: '“Ben gerçekten böyle mi görünüyorum?”'},
	{start: 5.28, end: 6.05, text: 'dediğin oldu mu?'},
	{start: 6.97, end: 10.03, text: 'Aslında bunun nedeni sandığından çok daha ilginç.'},
	{start: 10.44, end: 13.75, text: 'Her gün aynada kendinin yansıtılmış görüntüsünü görüyorsun.'},
	{start: 14.12, end: 16.43, text: 'Beynin de zamanla bu görüntüye alışıyor.'},
	{start: 17.48, end: 23.32, text: 'Ancak fotoğrafın yansıtılmadığında yüzündeki küçük asimetriler alıştığının tersinde görünüyor.'},
	{start: 23.79, end: 27.81, text: 'Beynin bu farklılığı hemen fark ediyor ve görüntüyü yabancı bulabiliyor.'},
	{start: 28.36, end: 32.74, text: 'Psikolojide buna katkıda bulunan etkiye salt maruz kalma etkisi deniyor.'},
	{start: 33.12, end: 36.79, text: 'Yani aşina olduğumuz şeyleri daha çok beğenme eğilimindeyiz.'},
	{start: 37.09, end: 41.35, text: 'Üstelik kameranın açısı ve çekim mesafesi de görünüşünü değiştirebiliyor.'},
	{start: 41.81, end: 44.58, text: 'Kısacası, fotoğrafta kötü görünmüyor olabilirsin.'},
	{start: 44.87, end: 47.93, text: 'Sadece kendini görmeye alıştığın şekilde görmüyorsun!'},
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
