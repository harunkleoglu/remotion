// Diyalog: her replik bir ses dosyasının [from, to] aralığıdır ve sahnede `at` saniyesinde başlar.
// Ses, dudak hareketi (talk) ve altyazı aynı listeden üretilir; böylece hepsi birebir eş kalır.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {SANS} from '../Kit/Look';
import {ANNE_WORDS, BABA_WORDS, KEREM_WORDS, Word} from './words';
import {ANNE3_WORDS, BABA3_WORDS, EMRE3_WORDS, GIRISIMCI3_WORDS, GURU3_WORDS, KEREM3_WORDS, YONETICI3_WORDS} from './words3';
import {ANNE4_WORDS, EMRE4_WORDS, KEREM4_WORDS, TAYFUN4_WORDS} from './words4';
import {AJAN5_WORDS, ANNE5_WORDS, BABA5_WORDS, KEREM5_WORDS} from './words5';
import {ANNE2_WORDS, BABA2_WORDS, KEREM2_WORDS} from './words2';

export type Who = 'kerem' | 'anne' | 'baba' | 'mert' | 'can' | 'anlatici' | 'girisimci' | 'yonetici' | 'guru' | 'emre' | 'tayfun' | 'ajan3';
/** ep: hangi bölümün ses dosyası (varsayılan 1) */
/** noSub: altyazısı yok (altyazı ayrı satırlarla bölünür) · mute: yalnız altyazı, ses çalmaz */
export type Line = {who: Who; from: number; to: number; at: number; text: string; ds?: boolean; gain?: number; ep?: 1 | 2 | 3 | 4 | 5; noSub?: boolean; mute?: boolean; src?: string; words?: Word[]};
/* src: ayrı kaydedilmiş replik dosyası (public/ altında yol) · words: o dosyanın kelime zamanları */

const file = (l: Line) => l.src ?? `ev-genci-${l.ep ?? 1}/${l.who}.mp3`;
const WORDS: Record<1 | 2 | 3 | 4 | 5, Partial<Record<Who, Word[]>>> = {
	1: {kerem: KEREM_WORDS, anne: ANNE_WORDS, baba: BABA_WORDS},
	2: {kerem: KEREM2_WORDS, anne: ANNE2_WORDS, baba: BABA2_WORDS},
	3: {kerem: KEREM3_WORDS, anne: ANNE3_WORDS, baba: BABA3_WORDS, girisimci: GIRISIMCI3_WORDS, yonetici: YONETICI3_WORDS, guru: GURU3_WORDS, emre: EMRE3_WORDS},
	4: {kerem: KEREM4_WORDS, anne: ANNE4_WORDS, emre: EMRE4_WORDS, tayfun: TAYFUN4_WORDS},
	5: {kerem: KEREM5_WORDS, anne: ANNE5_WORDS, baba: BABA5_WORDS, ajan3: AJAN5_WORDS},
};
const COLOR: Record<Who, string> = {kerem: '#ffffff', anne: '#ffe2bf', baba: '#d6dde6', mert: '#ffffff', can: '#d9ecf2', anlatici: '#fff4e0', girisimci: '#f3e2ff', yonetici: '#f3e2ff', guru: '#f3e2ff', emre: '#f3e2ff', tayfun: '#bff3e6', ajan3: '#d9b3ff'};

export const lineEnd = (l: Line) => l.at + (l.to - l.from);

/** repliğin ses kuyruğu: 5 kare pay, ama kayıttaki bir sonraki sözcüğe taşmaz (yoksa sonraki repliğin ilk hecesi duyulur) */
const tail = (l: Line) => {
	const next = (l.words ?? WORDS[l.ep ?? 1][l.who] ?? []).find((w) => w.start > l.to - 0.02);
	return Math.max(Math.round(l.to * 30), Math.min(Math.round(l.to * 30) + 5, next ? Math.floor(next.start * 30) - 2 : 1e9));
};

export const DialogAudio: React.FC<{lines: Line[]; volume?: number}> = ({lines, volume = 1}) => (
	<>
		{lines.filter((l) => !l.mute).map((l, i) => (
			<Sequence key={i} from={Math.round(l.at * 30)} layout="none">
				<Audio src={staticFile(file(l))} trimBefore={Math.max(0, Math.round(l.from * 30) - 1)} trimAfter={tail(l)} volume={volume * (l.gain ?? 1)} />
			</Sequence>
		))}
	</>
);

/** Konuşanın ağız açıklığı (0…1): yalnızca kelime söylenirken açılır, hece ritminde salınır */
export const talkAt = (lines: Line[], who: Who, f: number): number => {
	const t = f / 30;
	for (const l of lines) {
		if (l.who !== who || l.ds || l.mute) continue;
		const local = t - l.at + l.from;
		if (local < l.from - 0.02 || local > l.to + 0.04) continue;
		const w = (l.words ?? WORDS[l.ep ?? 1][who] ?? []).find((x) => local >= x.start - 0.02 && local <= x.end + 0.02);
		if (!w) return 0;
		const p = (local - w.start) / Math.max(0.08, w.end - w.start);
		const syll = Math.max(1, Math.round(w.w.replace(/[^aeıioöuüAEIİOÖUÜ]/g, '').length));
		return 0.22 + 0.5 * Math.abs(Math.sin(p * Math.PI * syll));
	}
	return 0;
};

/** Altyazı: konuşanın rengiyle; dış ses italik */
export const Subtitle: React.FC<{lines: Line[]; f: number; bottom?: number; cuts?: number[]}> = ({lines, f, bottom = 420, cuts = []}) => {
	const t = f / 30;
	const subs = lines.filter((x) => !x.noSub).sort((a, b) => a.at - b.at);
	// cuts (kare): replik bittikten sonraki ilk kesmede altyazı da biter
	const cut = (x: Line) => (cuts.find((c) => c / 30 >= lineEnd(x) - 0.1) ?? 1e9) / 30;
	const l = subs.find((x, i) => t >= x.at - 0.05 && t < Math.min(lineEnd(x) + 0.45, cut(x) - 0.001, subs[i + 1] ? subs[i + 1].at - 0.05 : 1e9));
	if (!l) return null;
	const a = Math.min(1, (t - l.at + 0.05) / 0.15);
	return (
		<AbsoluteFill style={{top: 'auto', bottom, height: 'auto', alignItems: 'center', pointerEvents: 'none'}}>
			<div
				style={{
					maxWidth: 860,
					textAlign: 'center',
					fontFamily: SANS,
					fontStyle: l.ds ? 'italic' : 'normal',
					fontWeight: l.ds ? 600 : 700,
					fontSize: 54,
					lineHeight: 1.2,
					color: COLOR[l.who],
					opacity: a,
					WebkitTextStroke: '6px rgba(0,0,0,0.78)',
					paintOrder: 'stroke fill',
					textShadow: '0 4px 22px rgba(0,0,0,0.85)',
				}}
			>
				{l.text}
			</div>
		</AbsoluteFill>
	);
};
