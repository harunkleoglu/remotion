// node kareler.cjs <Kompozisyon> <çıktı klasörü> <ölçek> <kare…>: tek paketleme, tek tarayıcı (stills.sh çağırır)
const path = require('path');
const fs = require('fs');
const {bundle} = require('@remotion/bundler');
const {selectComposition, renderStill, openBrowser} = require('@remotion/renderer');

(async () => {
	const [id, out, scale, ...frames] = process.argv.slice(2);
	// BROWSER ile değiştirilir; dosya yoksa (kendi bilgisayarında) Remotion kendi tarayıcısını indirir
	const tarayici = process.env.BROWSER || '/opt/pw-browsers/chromium';
	const browserExecutable = fs.existsSync(tarayici) ? tarayici : null;
	const chromiumOptions = process.env.GL ? {gl: process.env.GL} : {};
	const serveUrl = await bundle({entryPoint: path.resolve(__dirname, '../../src/index.ts')});
	const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions});
	const composition = await selectComposition({serveUrl, id, puppeteerInstance, browserExecutable, chromiumOptions});
	fs.mkdirSync(out, {recursive: true});
	const jobs = frames.map((f, i) => ({f: Number(f), i}));
	const worker = async () => {
		while (jobs.length) {
			const {f, i} = jobs.shift();
			const output = path.join(out, `${String(i).padStart(3, '0')}.jpeg`);
			await renderStill({composition, serveUrl, frame: f, output, imageFormat: 'jpeg', scale: Number(scale), puppeteerInstance, browserExecutable, chromiumOptions});
		}
	};
	await Promise.all(Array.from({length: process.env.SEQ ? 1 : 3}, worker));
	await puppeteerInstance.close({silent: true});
	fs.rmSync(serveUrl, {recursive: true, force: true});
	process.exit(0);
})().catch((e) => {
	console.error(e);
	process.exit(1);
});
