// 2D stil denemeleri II: daha insani, detaylı karakter + aydınlık, renkli oda.
// Aynı sahne (kanepede oturan kişi cebindeki titreşime şaşkınca bakıyor; telefon sehpada) beş stilde.
// Geometri ortak; her stil oranı (baş/göz), çizgiyi, gölgelendirmeyi, renkleri ve dokuyu kendisi seçer.
// Tamamı kodla (SVG) çizilir; dış görsel yok.
import React, {useEffect, useRef, useState} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {SANS} from '../Kit/Look';

type Pal = {
	wall: string; wall2: string; trim: string; floor: string; floor2: string; rug: string; rug2: string;
	sky1: string; sky2: string; sky3: string; sun: string; city: string; frame: string;
	art1: string; art2: string; art3: string; lampShade: string; lampPole: string; light: string;
	couch: string; couchSh: string; cushion: string; cushionSh: string; couchLeg: string;
	plant: string; plantSh: string; pot: string; potSh: string;
	sweater: string; sweaterSh: string; collar: string; pants: string; pantsSh: string; seam: string;
	skin: string; skinSh: string; blush: string; hair: string; hairSh: string; hairHi: string;
	iris: string; eyeWhite: string; lip: string; brow: string;
	shoe: string; shoeSh: string; sole: string; wood: string; woodSh: string; phone: string; ghost: string;
	line: string;
};
type Shade = 'cel' | 'soft' | 'paint' | 'none';
type StyleCfg = {
	pal: Pal;
	head: number; // baş ölçeği (boyun dibinden)
	eye: number; // göz ölçeği
	line: number; // kontur kalınlığı (0: yok)
	lineByPart?: boolean; // kontur rengi = gölge rengi (anime)
	shade: Shade;
	grain?: number;
	paint?: boolean;
};

// ---------- yardımcı şekiller ----------
const rr = (x: number, y: number, w: number, h: number, r: number) =>
	`M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;

let uid = 0;
/** Gölgeli parça: taban + (cel/yumuşak) gölge hilali, isteğe bağlı kontur. */
const P: React.FC<{d: string; fill: string; sh?: string; s: StyleCfg; off?: [number, number]; line?: string; noLine?: boolean; tr?: string}> = ({d, fill, sh, s, off = [-16, -12], line, noLine, tr}) => {
	const id = `c${uid++}`;
	const lw = noLine ? 0 : s.line;
	const lc = line ?? (s.lineByPart && sh ? sh : s.pal.line);
	const shading = sh && s.shade !== 'none';
	return (
		<g transform={tr} filter={s.paint ? 'url(#paint)' : undefined}>
			<clipPath id={id}>
				<path d={d} />
			</clipPath>
			<path d={d} fill={shading ? sh : fill} />
			{shading ? (
				<g clipPath={`url(#${id})`}>
					<path d={d} fill={fill} transform={`translate(${off[0]} ${off[1]})`} filter={s.shade === 'soft' ? 'url(#soft)' : s.shade === 'paint' ? 'url(#brush)' : undefined} />
				</g>
			) : null}
			{lw > 0 ? <path d={d} fill="none" stroke={lc} strokeWidth={lw} strokeLinejoin="round" /> : null}
		</g>
	);
};

// ---------- oda ----------
const Room: React.FC<{s: StyleCfg}> = ({s}) => {
	const p = s.pal;
	return (
		<g>
			<defs>
				<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={p.sky1} />
					<stop offset="0.6" stopColor={p.sky2} />
					<stop offset="1" stopColor={p.sky3} />
				</linearGradient>
				<radialGradient id="glow">
					<stop offset="0" stopColor={p.light} stopOpacity="0.55" />
					<stop offset="1" stopColor={p.light} stopOpacity="0" />
				</radialGradient>
				<linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor={p.light} stopOpacity="0.35" />
					<stop offset="1" stopColor={p.light} stopOpacity="0" />
				</linearGradient>
			</defs>
			<rect width={1080} height={1920} fill={p.wall} />
			{/* duvar alt kuşağı */}
			<rect y={1060} width={1080} height={340} fill={p.wall2} />
			<rect y={1052} width={1080} height={14} fill={p.trim} />
			{/* zemin (parke) */}
			<rect y={1390} width={1080} height={530} fill={p.floor} />
			{Array.from({length: 9}).map((_, k) => (
				<line key={k} x1={0} y1={1430 + k * 58} x2={1080} y2={1430 + k * 58} stroke={p.floor2} strokeWidth={4} opacity={0.6} />
			))}
			{/* pencere: gün batımı ve şehir */}
			<path d={rr(70, 390, 330, 430, 14)} fill={p.frame} />
			<path d={rr(88, 408, 294, 394, 8)} fill="url(#sky)" />
			<circle cx={250} cy={650} r={62} fill={p.sun} />
			<path d="M88 802 V700 H130 V660 H170 V720 H205 V640 H245 V690 H290 V610 H330 V700 H382 V802 Z" fill={p.city} opacity={0.85} />
			<rect x={228} y={408} width={14} height={394} fill={p.frame} />
			<rect x={88} y={598} width={294} height={14} fill={p.frame} />
			<path d={rr(56, 812, 358, 24, 8)} fill={p.trim} />
			{/* pencereden düşen ışık */}
			<path d="M88 408 L382 408 L760 1390 L330 1390 Z" fill="url(#beam)" />
			{/* tablolar */}
			<path d={rr(700, 430, 170, 220, 8)} fill={p.frame} />
			<path d={rr(714, 444, 142, 192, 4)} fill={p.art1} />
			<circle cx={785} cy={520} r={42} fill={p.art2} />
			<path d="M714 636 L770 560 L810 600 L856 540 V636 Z" fill={p.art3} />
			<path d={rr(890, 480, 130, 130, 8)} fill={p.frame} />
			<path d={rr(902, 492, 106, 106, 4)} fill={p.art2} />
			<path d="M902 598 Q955 520 1008 598 Z" fill={p.art3} />
			{/* lambader (sağ) */}
			<circle cx={985} cy={760} r={260} fill="url(#glow)" />
			<line x1={985} y1={760} x2={985} y2={1390} stroke={p.lampPole} strokeWidth={10} />
			<P d="M925 690 L1045 690 L1070 790 L900 790 Z" fill={p.lampShade} sh={p.lampShade} s={{...s, shade: 'none'}} />
			{/* bitki (sol) */}
			<P d={rr(40, 1230, 130, 160, 24)} fill={p.pot} sh={p.potSh} s={s} />
			{[
				'M105 1235 C60 1150 20 1110 10 1040 C70 1060 110 1120 112 1230 Z',
				'M110 1232 C110 1120 140 1040 190 990 C200 1080 160 1170 118 1236 Z',
				'M100 1236 C60 1200 20 1190 -10 1180 C40 1150 90 1180 108 1230 Z',
				'M112 1234 C150 1180 200 1160 240 1170 C210 1210 160 1236 116 1240 Z',
				'M106 1232 C90 1140 70 1060 90 960 C120 1040 120 1140 112 1232 Z',
			].map((d, k) => (
				<P key={k} d={d} fill={p.plant} sh={p.plantSh} s={s} off={[10, -8]} />
			))}
			{/* halı */}
			<path d={ell(560, 1700, 500, 120)} fill={p.rug} />
			<path d={ell(560, 1700, 420, 88)} fill="none" stroke={p.rug2} strokeWidth={14} strokeDasharray="30 18" />
		</g>
	);
};

// ---------- kanepe ----------
const Couch: React.FC<{s: StyleCfg}> = ({s}) => {
	const p = s.pal;
	return (
		<g>
			<P d={rr(170, 890, 760, 330, 60)} fill={p.couch} sh={p.couchSh} s={s} off={[0, -26]} />
			{/* sırt minderleri */}
			<P d={rr(205, 930, 340, 260, 46)} fill={p.cushion} sh={p.cushionSh} s={s} off={[-14, -18]} />
			<P d={rr(560, 930, 340, 260, 46)} fill={p.cushion} sh={p.cushionSh} s={s} off={[-14, -18]} />
			{/* oturak */}
			<P d={rr(170, 1170, 760, 150, 40)} fill={p.cushion} sh={p.cushionSh} s={s} off={[0, -20]} />
			<P d={rr(150, 1300, 800, 80, 22)} fill={p.couch} sh={p.couchSh} s={s} off={[0, -16]} />
			{/* kolçaklar */}
			<P d={rr(110, 1040, 120, 340, 50)} fill={p.couch} sh={p.couchSh} s={s} />
			<P d={rr(870, 1040, 120, 340, 50)} fill={p.couch} sh={p.couchSh} s={s} />
			<P d={rr(175, 1375, 26, 50, 8)} fill={p.couchLeg} s={s} />
			<P d={rr(900, 1375, 26, 50, 8)} fill={p.couchLeg} s={s} />
		</g>
	);
};

// ---------- göz ----------
const Eye: React.FC<{x: number; y: number; k: number; s: StyleCfg; flip?: boolean}> = ({x, y, k, s, flip}) => {
	const p = s.pal;
	const w = 26 * k;
	const h = 15 * k;
	const almond = `M${x - w} ${y} Q${x} ${y - h * 1.5} ${x + w} ${y - 2} Q${x} ${y + h * 1.25} ${x - w} ${y} Z`;
	const id = `e${uid++}`;
	const big = k > 1.05;
	return (
		<g>
			<clipPath id={id}>
				<path d={almond} />
			</clipPath>
			<path d={almond} fill={p.eyeWhite} />
			<g clipPath={`url(#${id})`}>
				{/* bakış: aşağı-sağa, cebe */}
				<circle cx={x + w * 0.28} cy={y + h * 0.25} r={h * (big ? 1.12 : 0.95)} fill={p.iris} />
				<circle cx={x + w * 0.32} cy={y + h * 0.3} r={h * (big ? 0.55 : 0.48)} fill="#160e14" />
				<circle cx={x + w * 0.12} cy={y - h * 0.18} r={h * (big ? 0.36 : 0.24)} fill="#fff" />
				{big ? <circle cx={x + w * 0.5} cy={y + h * 0.6} r={h * 0.14} fill="#fff" opacity={0.9} /> : null}
				<path d={`M${x - w} ${y - h * 2} H${x + w} V${y - h * 0.55} Q${x} ${y - h * 1.1} ${x - w} ${y - h * 0.4} Z`} fill={p.skinSh} opacity={0.2} />
			</g>
			{/* üst kapak ve kirpik */}
			<path d={`M${x - w - 3} ${y + 1} Q${x} ${y - h * 1.55} ${x + w + 2} ${y - 3}`} fill="none" stroke={p.brow} strokeWidth={4.2 / Math.max(1, s.eye * 0.9)} strokeLinecap="round" />
			<path d={flip ? `M${x - w - 2} ${y} l-9 -5` : `M${x + w + 1} ${y - 3} l9 -6`} stroke={p.brow} strokeWidth={Math.max(2.5, 2.6 * k)} strokeLinecap="round" />
		</g>
	);
};

// ---------- el (parmaklı) ----------
const Hand: React.FC<{x: number; y: number; rot: number; s: StyleCfg; sc?: number}> = ({x, y, rot, s, sc = 1.22}) => {
	const p = s.pal;
	const fingers = [
		[-17, 40, 36],
		[-5, 46, 40],
		[7, 44, 38],
		[18, 38, 32],
	];
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
			{fingers.map(([fx, , len], i) => (
				<P key={i} d={rr(fx - 6.5, 18, 13, len + 6, 6.5)} fill={p.skin} sh={p.skinSh} s={s} off={[-4, -4]} />
			))}
			<P d="M-26 -10 C-26 -24 26 -24 28 -10 L28 26 C26 36 -24 36 -26 26 Z" fill={p.skin} sh={p.skinSh} s={s} off={[-6, -6]} />
			<P d="M-24 2 C-40 10 -46 28 -40 40 C-34 46 -26 38 -22 26 Z" fill={p.skin} sh={p.skinSh} s={s} off={[-4, -4]} />
		</g>
	);
};

// ---------- kişi ----------
const NECK: [number, number] = [482, 868];
const Person: React.FC<{s: StyleCfg}> = ({s}) => {
	const p = s.pal;
	const headTr = `translate(${NECK[0]} ${NECK[1]}) scale(${s.head}) translate(${-NECK[0]} ${-NECK[1]})`;
	return (
		<g>
			{/* uzak bacak */}
			<P d="M500 1150 C600 1135 720 1170 800 1205 C836 1222 836 1268 796 1278 C720 1274 600 1246 500 1240 Z" fill={p.pantsSh} sh={p.pantsSh} s={s} />
			<P d="M764 1244 L836 1244 C842 1340 840 1420 834 1468 L786 1468 C780 1404 770 1322 764 1244 Z" fill={p.pantsSh} sh={p.pantsSh} s={s} />
			<P d="M780 1456 C802 1446 842 1450 874 1468 C900 1482 894 1504 862 1506 L786 1506 C772 1498 770 1470 780 1456 Z" fill={p.shoeSh} sh={p.shoeSh} s={s} />
			{/* sol kol (kanepede) */}
			<P d="M352 910 C312 960 300 1040 306 1088 L356 1092 C358 1040 368 982 384 938 Z" fill={p.sweater} sh={p.sweaterSh} s={s} />
			{/* gövde: kazak */}
			<P d="M346 912 C380 880 432 872 456 874 L512 874 C548 872 600 884 626 914 C654 966 654 1080 644 1186 L352 1186 C340 1084 326 966 346 912 Z" fill={p.sweater} sh={p.sweaterSh} s={s} off={[-22, -10]} />
			{/* kazak kıvrımları */}
			<path d="M420 1000 C440 1030 450 1070 446 1110 M560 990 C548 1030 546 1080 552 1130 M380 1150 C440 1162 540 1166 620 1150" fill="none" stroke={p.sweaterSh} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
			<P d="M306 1074 C300 1124 304 1164 314 1200 L356 1200 C354 1162 354 1122 352 1078 Z" fill={p.sweater} sh={p.sweaterSh} s={s} />
			<P d={rr(304, 1186, 56, 22, 8)} fill={p.collar} s={s} />
			<Hand x={330} y={1214} rot={8} s={s} />
			{/* yakın bacak */}
			<P d="M356 1170 C480 1158 640 1196 722 1244 C764 1268 762 1322 716 1330 C640 1334 480 1306 366 1284 Z" fill={p.pants} sh={p.pantsSh} s={s} off={[-10, -18]} />
			<path d="M420 1200 C520 1210 620 1236 700 1270" fill="none" stroke={p.seam} strokeWidth={4} strokeDasharray="10 8" opacity={0.8} />
			<P d="M680 1300 L756 1300 C762 1380 762 1440 754 1500 L700 1500 C694 1440 688 1370 680 1300 Z" fill={p.pants} sh={p.pantsSh} s={s} />
			<P d="M694 1488 C720 1478 766 1482 798 1500 C822 1514 816 1536 786 1538 L698 1538 C682 1530 682 1500 694 1488 Z" fill={p.shoe} sh={p.shoeSh} s={s} />
			<P d="M690 1528 L800 1528 C812 1528 814 1542 800 1544 L694 1544 C684 1542 682 1530 690 1528 Z" fill={p.sole} s={s} />
			{/* cepteki hayalet */}
			<g transform="rotate(14 585 1248)">
				{[0, 1, 2].map((k) => (
					<ellipse key={k} cx={585} cy={1248} rx={70 + k * 42} ry={(70 + k * 42) * 0.5} fill="none" stroke={p.ghost} strokeWidth={6 - k * 1.5} opacity={0.9 - k * 0.25} filter="url(#gl)" />
				))}
				<path d={rr(545, 1222, 80, 52, 10)} fill={p.ghost} fillOpacity={0.25} stroke={p.ghost} strokeWidth={6} filter="url(#gl)" />
			</g>
			{/* sağ kol: cebe uzanıyor */}
			<P d="M604 906 C650 932 676 1002 676 1074 L628 1084 C622 1014 604 964 586 934 Z" fill={p.sweater} sh={p.sweaterSh} s={s} />
			<P d="M630 1070 L678 1066 C690 1110 694 1150 690 1178 L642 1182 C640 1150 636 1110 630 1070 Z" fill={p.sweater} sh={p.sweaterSh} s={s} />
			<P d={rr(638, 1166, 56, 22, 8)} fill={p.collar} s={s} />
			<Hand x={668} y={1192} rot={22} s={s} />
			{/* boyun ve baş */}
			<g transform={headTr}>
				<P d="M456 836 L452 884 L514 884 L512 834 Z" fill={p.skin} sh={p.skinSh} s={s} off={[10, -14]} />
				<P d={ell(484, 888, 62, 18)} fill={p.collar} s={s} />
				{/* kulak */}
				<P d={ell(404, 748, 17, 27)} fill={p.skin} sh={p.skinSh} s={s} off={[6, -4]} />
				{/* yüz: 3/4, hafif aşağı eğik */}
				<P d="M400 728 C396 652 444 612 498 616 C552 620 576 672 570 734 C566 796 534 846 490 852 C446 856 404 812 400 728 Z" fill={p.skin} sh={p.skinSh} s={s} off={[-14, -8]} />
				{/* saç */}
				<P d="M388 742 C368 646 418 584 494 584 C566 586 606 634 590 708 C580 686 564 670 542 664 C530 688 512 692 500 680 C490 694 466 692 458 680 C448 692 434 688 438 674 C424 692 414 716 410 748 Z" fill={p.hair} sh={p.hairSh} s={s} off={[-12, -12]} />
				<path d="M440 610 C470 600 510 600 540 612 M420 640 C440 626 470 620 500 624" fill="none" stroke={p.hairHi} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
				{/* kaşlar: şaşkın, yukarıda */}
				<path d="M428 712 Q452 694 476 704" fill="none" stroke={p.brow} strokeWidth={8} strokeLinecap="round" />
				<path d="M510 706 Q534 694 558 710" fill="none" stroke={p.brow} strokeWidth={8} strokeLinecap="round" />
				{(() => {
					const lx = 458 - (s.eye - 1) * 30;
					const rx = 528 + (s.eye - 1) * 22;
					const kk = s.eye > 1.2 ? 1.12 : 1;
					return (
						<>
							<g transform={`translate(${lx} 740) scale(${s.eye}) translate(${-lx} -740)`}>
								<Eye x={lx} y={740} k={kk} s={s} flip />
							</g>
							<g transform={`translate(${rx} 742) scale(${s.eye * 0.94}) translate(${-rx} -742)`}>
								<Eye x={rx} y={742} k={kk} s={s} />
							</g>
						</>
					);
				})()}
				{/* burun, yanak, ağız */}
				<path d="M500 752 C504 768 508 780 498 790 C492 794 486 792 484 788" fill="none" stroke={p.skinSh} strokeWidth={5} strokeLinecap="round" />
				<ellipse cx={444} cy={790} rx={22} ry={12} fill={p.blush} opacity={0.45} />
				<ellipse cx={548} cy={792} rx={18} ry={11} fill={p.blush} opacity={0.4} />
				<ellipse cx={502} cy={818} rx={13} ry={10} fill={p.lip} />
				<ellipse cx={502} cy={821} rx={8} ry={5} fill="#5a1f2a" opacity={0.7} />
			</g>
		</g>
	);
};

// ---------- sehpa ve telefon ----------
const Table: React.FC<{s: StyleCfg}> = ({s}) => {
	const p = s.pal;
	return (
		<g>
			<ellipse cx={800} cy={1800} rx={300} ry={34} fill="#000" opacity={0.18} />
			<P d="M540 1600 L1060 1600 L1080 1652 L520 1652 Z" fill={p.wood} sh={p.woodSh} s={s} off={[0, -10]} />
			<P d={rr(520, 1650, 560, 22, 6)} fill={p.woodSh} s={s} />
			<P d={rr(560, 1670, 22, 130, 6)} fill={p.woodSh} s={s} />
			<P d={rr(1020, 1670, 22, 130, 6)} fill={p.woodSh} s={s} />
			{/* sessiz telefon (ekranı kapalı) */}
			<P d="M720 1612 L832 1608 L846 1636 L728 1641 Z" fill={p.phone} s={s} />
			<path d="M735 1616 L826 1613" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={3} />
			{/* kupa */}
			<P d={rr(930, 1560, 56, 62, 12)} fill={p.art2} sh={p.art3} s={s} />
			<path d="M986 1574 C1010 1574 1010 1606 986 1606" fill="none" stroke={p.art2} strokeWidth={8} />
		</g>
	);
};

const Defs: React.FC<{s: StyleCfg}> = ({s}) => (
	<defs>
		<filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
			<feGaussianBlur stdDeviation="9" />
		</filter>
		<filter id="brush" x="-20%" y="-20%" width="140%" height="140%">
			<feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed="8" result="n" />
			<feDisplacementMap in="SourceGraphic" in2="n" scale="16" result="d" />
			<feGaussianBlur in="d" stdDeviation="2" />
		</filter>
		<filter id="paint" x="-10%" y="-10%" width="120%" height="120%">
			<feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="3" result="n" />
			<feDisplacementMap in="SourceGraphic" in2="n" scale="5" />
		</filter>
		<filter id="gl" x="-50%" y="-50%" width="200%" height="200%">
			<feGaussianBlur stdDeviation="5" result="b" />
			<feMerge>
				<feMergeNode in="b" />
				<feMergeNode in="SourceGraphic" />
			</feMerge>
		</filter>
		<filter id="grain" x="0" y="0" width="100%" height="100%">
			<feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="5" />
			<feColorMatrix type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${s.grain ?? 0} 0`} />
		</filter>
	</defs>
);

const SceneSvg: React.FC<{s: StyleCfg}> = ({s}) => {
	uid = 0;
	return (
		<svg xmlns="http://www.w3.org/2000/svg" width={1080} height={1920} viewBox="0 0 1080 1920">
			<Defs s={s} />
			<Room s={s} />
			<Couch s={s} />
			<Person s={s} />
			<Table s={s} />
			{s.grain ? <rect width={1080} height={1920} filter="url(#grain)" style={{mixBlendMode: 'multiply'}} /> : null}
		</svg>
	);
};

const Label: React.FC<{n: number; name: string; note: string}> = ({n, name, note}) => (
	<div style={{position: 'absolute', top: 150, left: 140, right: 140, textAlign: 'center', fontFamily: SANS, color: '#1d1726', background: 'rgba(255,255,255,0.86)', borderRadius: 22, padding: '16px 0 20px', boxShadow: '0 10px 30px rgba(0,0,0,0.15)'}}>
		<div style={{fontSize: 28, fontWeight: 600, letterSpacing: '0.3em', opacity: 0.6}}>STİL {n}</div>
		<div style={{fontSize: 62, fontWeight: 800, marginTop: 4}}>{name}</div>
		<div style={{fontSize: 28, fontWeight: 500, marginTop: 6, opacity: 0.7}}>{note}</div>
	</div>
);

const Frame: React.FC<{s: StyleCfg; n: number; name: string; note: string}> = ({s, n, name, note}) => (
	<AbsoluteFill>
		<SceneSvg s={s} />
		<Label n={n} name={name} note={note} />
	</AbsoluteFill>
);

// ================= paletler =================
const BRIGHT: Pal = {
	wall: '#7fd3c8', wall2: '#5fbfb3', trim: '#f7f1e3', floor: '#e0a46b', floor2: '#c98a52', rug: '#ff8a7a', rug2: '#ffe08a',
	sky1: '#6aa8ff', sky2: '#ffb36b', sky3: '#ff7a8a', sun: '#fff1a8', city: '#7a5ca8', frame: '#ffffff',
	art1: '#ffe08a', art2: '#ff6f61', art3: '#3d7bd9', lampShade: '#ffd166', lampPole: '#4a3b5c', light: '#fff2b0',
	couch: '#ff9f43', couchSh: '#e07a22', cushion: '#ffb867', cushionSh: '#f09337', couchLeg: '#6b4a2e',
	plant: '#3bbf6b', plantSh: '#24914c', pot: '#f25f5c', potSh: '#cc3f3c',
	sweater: '#ffd23f', sweaterSh: '#e6a91e', collar: '#e6a91e', pants: '#3d7bd9', pantsSh: '#2a5cb0', seam: '#ffe08a',
	skin: '#f5c19e', skinSh: '#dd9a76', blush: '#ff7a7a', hair: '#3b2433', hairSh: '#261521', hairHi: '#6b4560',
	iris: '#8a5a34', eyeWhite: '#ffffff', lip: '#d9606a', brow: '#2c1a26',
	shoe: '#ffffff', shoeSh: '#d6dbe6', sole: '#ff6f61', wood: '#c98a52', woodSh: '#9b6638', phone: '#232637', ghost: '#00e5ff',
	line: '#2b1e3a',
};
const EDITORIAL: Pal = {
	...BRIGHT,
	wall: '#e9dcc7', wall2: '#d7c3a5', trim: '#fbf6ec', floor: '#b98760', floor2: '#a3714c', rug: '#a8c3b4', rug2: '#e9dcc7',
	sky1: '#9cc4ff', sky2: '#ffd3a1', sky3: '#ffb08c', sun: '#fff6d8', city: '#8a7a9a', frame: '#fbf6ec',
	art1: '#e7c37e', art2: '#d9735b', art3: '#5c7d9e', lampShade: '#f1d9a6', lampPole: '#3a3530', light: '#ffe6b8',
	couch: '#5f8f86', couchSh: '#476f68', cushion: '#73a49a', cushionSh: '#56857c', couchLeg: '#4a3528',
	plant: '#5b9a63', plantSh: '#3f7448', pot: '#d9b38c', potSh: '#b78f67',
	sweater: '#c95f4a', sweaterSh: '#9e4535', collar: '#9e4535', pants: '#38435a', pantsSh: '#262f42', seam: '#c9a86a',
	skin: '#e4b08e', skinSh: '#c08566', blush: '#e08a7a', hair: '#2e2420', hairSh: '#1c1512', hairHi: '#5a4a40',
	iris: '#4a3626', brow: '#2a1f1a', lip: '#b8605c', shoe: '#f3efe6', shoeSh: '#cfc8b8', sole: '#8a7b68', wood: '#8b5e3c', woodSh: '#6a442a', ghost: '#2fd8ee', line: '#2a1f1a',
};
const ANIME: Pal = {
	...BRIGHT,
	wall: '#cfe8ff', wall2: '#b6d8f7', trim: '#ffffff', floor: '#f3d9b8', floor2: '#e3c39c', rug: '#ffc9d9', rug2: '#ffffff',
	sky1: '#7ec8ff', sky2: '#ffe0f0', sky3: '#ffb3c7', sun: '#ffffff', city: '#a7b8e8', frame: '#ffffff',
	art1: '#ffe9a8', art2: '#ff9fbf', art3: '#7ab8ff', lampShade: '#fff2c7', lampPole: '#8a9cc7', light: '#ffffff',
	couch: '#8fb6ff', couchSh: '#6b93e3', cushion: '#a9c8ff', cushionSh: '#7fa6ef', couchLeg: '#6a7aa8',
	plant: '#7ed99b', plantSh: '#4fb874', pot: '#ffffff', potSh: '#d6e2f5',
	sweater: '#ffffff', sweaterSh: '#c9d6ef', collar: '#ff8fb0', pants: '#4a5a8c', pantsSh: '#334270', seam: '#ffffff',
	skin: '#ffe2cf', skinSh: '#f2b9a0', blush: '#ff8fa3', hair: '#3c3f7a', hairSh: '#272a5a', hairHi: '#8c90d8',
	iris: '#3d7bd9', brow: '#2a2d5a', lip: '#ff8f9f', shoe: '#ff8fb0', shoeSh: '#e36a90', sole: '#ffffff', wood: '#e8c39a', woodSh: '#c99d70', ghost: '#00d9ff', line: '#3a3560',
};
const STORY: Pal = {
	...BRIGHT,
	wall: '#f6c453', wall2: '#e9a93b', trim: '#fff4dc', floor: '#9c5a3c', floor2: '#7f4630', rug: '#3e8f8a', rug2: '#f6c453',
	sky1: '#4f86d9', sky2: '#f7a35c', sky3: '#e8576a', sun: '#fff0b0', city: '#2f4f86', frame: '#fff4dc',
	art1: '#e8576a', art2: '#fff0b0', art3: '#3e8f8a', lampShade: '#e8576a', lampPole: '#3a2a22', light: '#fff0b0',
	couch: '#3e8f8a', couchSh: '#2c6b67', cushion: '#58a9a3', cushionSh: '#3e8f8a', couchLeg: '#3a2a22',
	plant: '#4f9c4a', plantSh: '#356e33', pot: '#e8576a', potSh: '#b83a4e',
	sweater: '#e8576a', sweaterSh: '#b83a4e', collar: '#b83a4e', pants: '#2f4f86', pantsSh: '#1f3866', seam: '#f6c453',
	skin: '#f0b48c', skinSh: '#cf8a64', hair: '#5a2e1e', hairSh: '#3e1d12', hairHi: '#8a5038', brow: '#3e1d12', iris: '#4a2a18',
	shoe: '#fff4dc', shoeSh: '#e3d3b0', sole: '#9c5a3c', wood: '#7f4630', woodSh: '#5e321f', ghost: '#5ff2ff', line: '#3a2a22',
};

// ================= stiller =================
export const P1Cartoon: React.FC = () => <Frame n={1} name="Çizgi film" note="kalın kontur, büyük baş ve gözler, canlı renk" s={{pal: BRIGHT, head: 1.25, eye: 1.3, line: 5, shade: 'cel'}} />;
export const P2Editorial: React.FC = () => <Frame n={2} name="Yarı gerçekçi" note="gerçek oranlar, yumuşak ışık-gölge, kontursız" s={{pal: EDITORIAL, head: 1.0, eye: 1.0, line: 0, shade: 'soft', grain: 0.08}} />;
export const P3Anime: React.FC = () => <Frame n={3} name="Anime esintili" note="ince renkli çizgi, iki ton gölge, parlak gözler" s={{pal: ANIME, head: 1.12, eye: 1.3, line: 2.5, lineByPart: true, shade: 'cel'}} />;
export const P4Story: React.FC = () => <Frame n={4} name="Masal kitabı" note="guaj fırça izi, sıcak renkler, kâğıt dokusu" s={{pal: STORY, head: 1.12, eye: 1.1, line: 0, shade: 'paint', grain: 0.22, paint: true}} />;

// Piksel sanat: sahne küçük çözünürlükte çizilir, büyütülürken yumuşatılmaz.
export const P5Pixel: React.FC = () => {
	const ref = useRef<HTMLCanvasElement>(null);
	const [handle] = useState(() => delayRender('piksel'));
	useEffect(() => {
		const s: StyleCfg = {pal: BRIGHT, head: 1.2, eye: 1.25, line: 7, shade: 'cel'};
		const svg = renderToStaticMarkup(<SceneSvg s={s} />);
		const img = new Image();
		img.onload = () => {
			const c = ref.current!;
			const ctx = c.getContext('2d')!;
			ctx.imageSmoothingEnabled = true;
			ctx.drawImage(img, 0, 0, c.width, c.height);
			// renk sayısını azalt (retro palet hissi)
			const d = ctx.getImageData(0, 0, c.width, c.height);
			for (let i = 0; i < d.data.length; i += 4) for (let k = 0; k < 3; k++) d.data[i + k] = Math.round(d.data[i + k] / 36) * 36;
			ctx.putImageData(d, 0, 0);
			continueRender(handle);
		};
		img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
	}, [handle]);
	return (
		<AbsoluteFill>
			<canvas ref={ref} width={180} height={320} style={{width: 1080, height: 1920, imageRendering: 'pixelated'}} />
			<Label n={5} name="Piksel sanat" note="retro oyun dokusu, sınırlı palet, net pikseller" />
		</AbsoluteFill>
	);
};
