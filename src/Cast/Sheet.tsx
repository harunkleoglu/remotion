// Karakter referans sayfaları (1920×1080) ve şeffaf PNG kesitleri.
// Sayfalar: ana sayfa (tam boy + ifadeler + palet), dönüş (5 açı), pozlar (8 poz), eller, kadro.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {SANS} from '../Kit/Look';
import {Character} from './Character';
import {CAST, CharacterSpec, EXPRESSIONS} from './characters';
import {EV_CAST} from './evgenci';
import {MEMORY_CAST} from './memory';
import {EMRE} from '../EvGenci/b3cast';
import {TAYFUN} from '../EvGenci/b4cast';
import {TayfunKart} from '../EvGenci/TayfunKart';
import {Hand, HAND_SHAPES, HandShape, HeldProp} from './hands';
import {Hand3D, handFrame, Proj} from './hand3d';
import {circlePts, hullPath, norm, scl, V3} from './geom';
import {nextId, resetIds} from './paint';
import {mirrorPose, POSE_LIST, POSES, PoseId} from './poses';

const INK = '#2a2430';
const PAPER = '#f5f0e7';
const ALL = [...CAST, ...EV_CAST, ...MEMORY_CAST, EMRE, TAYFUN];
export const byId = (id: string) => ALL.find((c) => c.id === id) ?? CAST[0];
const MAXH = Math.max(...CAST.map((c) => c.body.H));

const Grid: React.FC = () => (
	<g opacity={0.5}>
		{Array.from({length: 40}).map((_, i) => (
			<line key={`v${i}`} x1={i * 50} y1={0} x2={i * 50} y2={1080} stroke="#e6dfd2" strokeWidth={1} />
		))}
		{Array.from({length: 22}).map((_, i) => (
			<line key={`h${i}`} x1={0} y1={i * 50} x2={1920} y2={i * 50} stroke="#e6dfd2" strokeWidth={1} />
		))}
	</g>
);

const Footer: React.FC<{text: string}> = ({text}) => (
	<text x={60} y={36} fontFamily={SANS} fontSize={16} fill={INK} opacity={0.45}>
		Nasıl Yani? · Karakter referansı v2 · yarı gerçekçi stil · ışık sol üstten · {text}
	</text>
);

const Title: React.FC<{c: CharacterSpec; sub: string}> = ({c, sub}) => (
	<g fontFamily={SANS} fill={INK}>
		<text x={60} y={112} fontSize={60} fontWeight={800}>
			{c.name}
		</text>
		<text x={64} y={150} fontSize={24} fontWeight={600} opacity={0.55}>
			{sub}
		</text>
	</g>
);

const Swatch: React.FC<{x: number; y: number; color: string; label: string}> = ({x, y, color, label}) => (
	<g>
		<rect x={x} y={y} width={62} height={62} rx={12} fill={color} stroke="rgba(0,0,0,0.12)" />
		<text x={x + 31} y={y + 88} textAnchor="middle" fontFamily={SANS} fontSize={17} fontWeight={600} fill={INK} opacity={0.75}>
			{label}
		</text>
		<text x={x + 31} y={y + 108} textAnchor="middle" fontFamily={SANS} fontSize={13} fill={INK} opacity={0.5}>
			{color.toUpperCase()}
		</text>
	</g>
);

/** Ana sayfa: tam boy önden, 4 ifade, kişilik, kullanım, palet */
export const CharacterSheet: React.FC<{id: string}> = ({id}) => {
	resetIds();
	const c = byId(id);
	const SCALE = 1.2;
	const GROUND = 1010;
	const H = c.body.H;
	const top = GROUND - H * SCALE;
	const fx = 360;
	const col = c.colors;
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<Grid />
				<g>
					{Array.from({length: Math.floor(H / 100) + 1}).map((_, k) => {
						const y = top + k * 100 * SCALE;
						return (
							<g key={k}>
								<line x1={70} y1={y} x2={96} y2={y} stroke={INK} strokeWidth={1.5} opacity={0.5} />
								<text x={60} y={y + 5} textAnchor="end" fontFamily={SANS} fontSize={14} fill={INK} opacity={0.5}>
									{k}
								</text>
							</g>
						);
					})}
					<line x1={70} y1={top} x2={70} y2={GROUND} stroke={INK} strokeWidth={1.5} opacity={0.5} />
					<text x={70} y={top - 16} textAnchor="middle" fontFamily={SANS} fontSize={13} fill={INK} opacity={0.5}>
						BAŞ
					</text>
				</g>
				<line x1={120} y1={GROUND} x2={640} y2={GROUND} stroke={INK} strokeWidth={1.5} opacity={0.25} />
				<g transform={`translate(${fx} ${top}) scale(${SCALE})`}>
					<Character c={c} expr={EXPRESSIONS[0]} />
					{id === 'tayfun' ? <TayfunKart /> : null}
				</g>
				<text x={fx} y={GROUND + 46} textAnchor="middle" fontFamily={SANS} fontSize={18} fontWeight={600} letterSpacing="0.2em" fill={INK} opacity={0.55}>
					ÖNDEN · TAM BOY
				</text>
				{EXPRESSIONS.map((e, i) => {
					const cx = 860 + (i % 2) * 330;
					const cy = 120 + Math.floor(i / 2) * 470;
					const hs = 2.3;
					const cid = `xc${i}`;
					return (
						<g key={e.name}>
							<rect x={cx - 150} y={cy - 40} width={300} height={420} rx={26} fill="#fffdf8" stroke="#e4dccd" />
							<clipPath id={cid}>
								<rect x={cx - 150} y={cy - 40} width={300} height={360} rx={26} />
							</clipPath>
							<g clipPath={`url(#${cid})`}>
								<g transform={`translate(${cx} ${cy + 34}) scale(${hs})`}>
									<Character c={c} expr={e} shadow={false} />
								</g>
							</g>
							<text x={cx} y={cy + 360} textAnchor="middle" fontFamily={SANS} fontSize={24} fontWeight={700} fill={INK}>
								{e.name}
							</text>
						</g>
					);
				})}
				<g fontFamily={SANS} fill={INK}>
					<text x={1420} y={150} fontSize={c.name.length > 8 ? 70 : 88} fontWeight={800}>
						{c.name}
					</text>
					<foreignObject x={1420} y={168} width={480} height={70}>
						<div style={{fontFamily: SANS, fontSize: 24, fontWeight: 600, lineHeight: 1.3, color: INK, opacity: 0.6}}>
							{c.age} yaş · {c.role}
						</div>
					</foreignObject>
					<text x={1424} y={268} fontSize={18} fontWeight={700} letterSpacing="0.22em" opacity={0.5}>
						KİŞİLİK
					</text>
					{c.about.map((t, i) => (
						<text key={i} x={1424} y={306 + i * 36} fontSize={25}>
							• {t}
						</text>
					))}
					<text x={1424} y={438} fontSize={18} fontWeight={700} letterSpacing="0.22em" opacity={0.5}>
						KULLANIM
					</text>
					{c.use.map((t, i) => (
						<text key={i} x={1424} y={476 + i * 36} fontSize={25}>
							• {t}
						</text>
					))}
					<text x={1424} y={608} fontSize={18} fontWeight={700} letterSpacing="0.22em" opacity={0.5}>
						KIYAFET
					</text>
					<foreignObject x={1420} y={620} width={460} height={90}>
						<div style={{fontFamily: SANS, fontSize: 23, lineHeight: 1.35, color: INK}}>{c.outfit}</div>
					</foreignObject>
					<text x={1424} y={760} fontSize={18} fontWeight={700} letterSpacing="0.22em" opacity={0.5}>
						RENK PALETİ
					</text>
				</g>
				{(
					[
						[col.skin, 'Ten'],
						[col.hair, 'Saç'],
						[col.iris, 'Göz'],
						[col.top, 'Üst'],
						[col.bottom, 'Alt'],
						[col.shoe, 'Ayakkabı'],
					] as [string, string][]
				).map(([color, label], i) => (
					<Swatch key={label} x={1424 + (i % 3) * 150} y={782 + Math.floor(i / 3) * 140} color={color} label={label} />
				))}
				<Footer text="ölçü: 1 baş = 100 birim" />
			</svg>
		</AbsoluteFill>
	);
};

export const TURN_VIEWS: {v: number; name: string}[] = [
	{v: 0, name: 'Ön'},
	{v: 45, name: '3/4 ön'},
	{v: 90, name: 'Yan'},
	{v: 135, name: '3/4 arka'},
	{v: 180, name: 'Arka'},
];

/** Dönüş sayfası: aynı karakter 5 açıdan, ortak zemin ve boy çizgileri */
export const TurnSheet: React.FC<{id: string}> = ({id}) => {
	resetIds();
	const c = byId(id);
	const sc = 1.05;
	const ground = 990;
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<Grid />
				<Title c={c} sub="Dönüş · ayakta, nötr" />
				{[0, 100, 200, 300, 400, 500, 600, 700].map((u) =>
					u <= c.body.H ? <line key={u} x1={60} y1={ground - c.body.H * sc + u * sc} x2={1860} y2={ground - c.body.H * sc + u * sc} stroke={INK} strokeWidth={1} strokeDasharray="5 9" opacity={0.15} /> : null,
				)}
				<line x1={60} y1={ground} x2={1860} y2={ground} stroke={INK} strokeWidth={1.5} opacity={0.3} />
				{TURN_VIEWS.map((t, i) => {
					const x = 250 + i * 355;
					return (
						<g key={t.v}>
							<g transform={`translate(${x} ${ground - c.body.H * sc}) scale(${sc})`}>
								<Character c={c} pose={POSES.ayakta} view={t.v} expr={EXPRESSIONS[0]} />
								{id === 'tayfun' ? <TayfunKart view={t.v} /> : null}
							</g>
							<text x={x} y={ground + 50} textAnchor="middle" fontFamily={SANS} fontSize={26} fontWeight={700} fill={INK}>
								{t.name}
							</text>
							<text x={x} y={ground + 78} textAnchor="middle" fontFamily={SANS} fontSize={17} fill={INK} opacity={0.5}>
								view={t.v}°
							</text>
						</g>
					);
				})}
				<Footer text="dönüş" />
			</svg>
		</AbsoluteFill>
	);
};

/** Poz sayfası: 8 temel poz */
export const PoseSheet: React.FC<{id: string}> = ({id}) => {
	resetIds();
	const c = byId(id);
	const sc = 400 / MAXH;
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<Grid />
				<text x={60} y={36} fontFamily={SANS} fontSize={16} fill={INK} opacity={0.45}>
					Nasıl Yani? · Karakter referansı v2 · {c.name} · temel pozlar (kod adıyla: POSES.ad)
				</text>
				{POSE_LIST.map((p, i) => {
					const col = i % 4;
					const row = Math.floor(i / 4);
					const cx = 245 + col * 477;
					const ground = 488 + row * 520;
					return (
						<g key={p.id}>
							<rect x={cx - 225} y={ground - 430} width={450} height={500} rx={24} fill="#fffdf8" stroke="#e4dccd" />
							<line x1={cx - 200} y1={ground} x2={cx + 200} y2={ground} stroke={INK} strokeWidth={1.2} opacity={0.18} />
							<g transform={`translate(${cx} ${ground - c.body.H * sc}) scale(${sc})`}>
								<Character c={c} pose={p} />
							</g>
							<text x={cx - 205} y={ground + 46} fontFamily={SANS} fontSize={24} fontWeight={700} fill={INK}>
								{p.name}
							</text>
							<text x={cx + 205} y={ground + 46} textAnchor="end" fontFamily={SANS} fontSize={16} fill={INK} opacity={0.5}>
								{p.id} · {p.view ?? 0}°
							</text>
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};

/** El şekilleri: 5 şekil × 4 ten rengi */
export const HandsSheet: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<Grid />
				<text x={60} y={36} fontFamily={SANS} fontSize={16} fill={INK} opacity={0.45}>
					Nasıl Yani? · Karakter referansı v2 · el şekilleri (hand: relaxed | open | point | fist | phone)
				</text>
				<text x={60} y={112} fontFamily={SANS} fontSize={60} fontWeight={800} fill={INK}>
					Eller
				</text>
				{HAND_SHAPES.map((h, i) => (
					<g key={h.id}>
						<text x={420 + i * 300} y={170} textAnchor="middle" fontFamily={SANS} fontSize={24} fontWeight={700} fill={INK}>
							{h.name}
						</text>
						<text x={420 + i * 300} y={196} textAnchor="middle" fontFamily={SANS} fontSize={16} fill={INK} opacity={0.5}>
							{h.id}
						</text>
					</g>
				))}
				{CAST.map((c, r) => (
					<g key={c.id}>
						<line x1={60} y1={412 + r * 205} x2={1860} y2={412 + r * 205} stroke={INK} opacity={0.08} />
						<text x={60} y={340 + r * 205} fontFamily={SANS} fontSize={24} fontWeight={700} fill={INK}>
							{c.name}
						</text>
						{HAND_SHAPES.map((h, i) => (
							<g key={h.id} transform={`translate(${420 + i * 300} ${400 + r * 205}) scale(2.2)`}>
								<Hand c={c} shape={h.id} at={[0, 0]} angle={180} mirror={1} />
							</g>
						))}
					</g>
				))}
			</svg>
		</AbsoluteFill>
	);
};

/** Kadro: dört karakter yan yana, boy karşılaştırması */
export const CastLineup: React.FC = () => {
	resetIds();
	const sc = 1.08;
	const ground = 960;
	const xs = [330, 750, 1170, 1560];
	const exprs = [2, 0, 1, 3];
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<Grid />
				<text x={960} y={96} textAnchor="middle" fontFamily={SANS} fontSize={58} fontWeight={800} fill={INK}>
					Nasıl Yani? · Karakter kadrosu
				</text>
				{[0, 200, 400, 600, 800].map((u) => (
					<line key={u} x1={80} y1={ground - u * sc} x2={1860} y2={ground - u * sc} stroke={INK} strokeWidth={1} strokeDasharray="6 8" opacity={0.18} />
				))}
				<line x1={80} y1={ground} x2={1860} y2={ground} stroke={INK} strokeWidth={1.5} opacity={0.3} />
				{CAST.map((c, i) => (
					<g key={c.id}>
						<g transform={`translate(${xs[i]} ${ground - c.body.H * sc}) scale(${sc})`}>
							<Character c={c} expr={EXPRESSIONS[exprs[i]]} view={i % 2 ? -12 : 12} />
						</g>
						<text x={xs[i]} y={ground + 52} textAnchor="middle" fontFamily={SANS} fontSize={34} fontWeight={800} fill={INK}>
							{c.name}
						</text>
						<text x={xs[i]} y={ground + 84} textAnchor="middle" fontFamily={SANS} fontSize={20} fontWeight={600} fill={INK} opacity={0.55}>
							{c.age} yaş
						</text>
					</g>
				))}
			</svg>
		</AbsoluteFill>
	);
};

/** Şeffaf PNG kesiti: tek karakter, tek poz/açı. 900×1400, zemin y=1330. */
export const Cutout: React.FC<{id: string; pose: PoseId; view?: number; expr?: number}> = ({id, pose, view, expr}) => {
	resetIds();
	const c = byId(id);
	const sc = 1240 / MAXH;
	return (
		<AbsoluteFill>
			<svg width={900} height={1400} viewBox="0 0 900 1400">
				<g transform={`translate(450 ${1330 - c.body.H * sc}) scale(${sc})`}>
					<Character c={c} pose={POSES[pose]} view={view} expr={expr === undefined ? undefined : EXPRESSIONS[expr]} />
				</g>
			</svg>
		</AbsoluteFill>
	);
};

/** PNG kesit listesi: her karakter için 5 açı (ayakta) + 8 poz (önerilen açıyla) */
export const CUTOUTS: {file: string; id: string; pose: PoseId; view?: number}[] = CAST.flatMap((c) => [
	...TURN_VIEWS.map((t) => ({file: `${c.id}/aci-${String(t.v).padStart(3, '0')}.png`, id: c.id, pose: 'ayakta' as PoseId, view: t.v})),
	...POSE_LIST.map((p) => ({file: `${c.id}/poz-${p.id}.png`, id: c.id, pose: p.id as PoseId})),
]);

/** Tüm kesitler sırayla (kare = CUTOUTS sırası); scripts/kit/karakter_png.sh ile dosyalara yazılır */
export const CutoutSeries: React.FC = () => {
	const f = useCurrentFrame();
	const k = CUTOUTS[Math.min(f, CUTOUTS.length - 1)];
	return <Cutout id={k.id} pose={k.pose} view={k.view} />;
};

/** Ev Gencinin Günlüğü kadrosu: Kerem'in 4 kıyafeti + Anne + Baba */
export const EvGenciLineup: React.FC = () => {
	resetIds();
	const sc = 0.98;
	const ground = 930;
	const labels = ['Evde', 'Pijama', 'Mezuniyet', 'Dışarı', '', ''];
	const exprs = [0, 3, 1, 0, 1, 0];
	const views = [10, -10, 12, -12, 14, -14];
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<Grid />
				<text x={960} y={86} textAnchor="middle" fontFamily={SANS} fontSize={54} fontWeight={800} fill={INK}>
					Ev Gencinin Günlüğü · Kadro
				</text>
				<text x={960} y={124} textAnchor="middle" fontFamily={SANS} fontSize={22} fontWeight={600} fill={INK} opacity={0.5}>
					Kerem (26) dört kıyafetle · Anne (52) · Baba (57)
				</text>
				{[0, 200, 400, 600].map((u) => (
					<line key={u} x1={60} y1={ground - u * sc} x2={1860} y2={ground - u * sc} stroke={INK} strokeWidth={1} strokeDasharray="6 8" opacity={0.16} />
				))}
				<line x1={60} y1={ground} x2={1860} y2={ground} stroke={INK} strokeWidth={1.5} opacity={0.3} />
				<line x1={1235} y1={170} x2={1235} y2={ground + 90} stroke={INK} strokeWidth={1} opacity={0.15} />
				{EV_CAST.map((c, i) => {
					const x = 175 + i * 300 + (i >= 4 ? 40 : 0);
					return (
						<g key={c.id}>
							<g transform={`translate(${x} ${ground - c.body.H * sc}) scale(${sc})`}>
								<Character c={c} expr={EXPRESSIONS[exprs[i]]} view={views[i]} />
							</g>
							<text x={x} y={ground + 50} textAnchor="middle" fontFamily={SANS} fontSize={32} fontWeight={800} fill={INK}>
								{labels[i] || c.name}
							</text>
							<text x={x} y={ground + 80} textAnchor="middle" fontFamily={SANS} fontSize={18} fontWeight={600} fill={INK} opacity={0.5}>
								{c.id}
							</text>
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};

/** Yüz yakın planları: 6 karakter × ön ve 3/4 */
export const EvGenciFaces: React.FC = () => {
	resetIds();
	const ids = ['kerem-ev', 'anne', 'baba'];
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<Grid />
				<text x={60} y={36} fontFamily={SANS} fontSize={16} fill={INK} opacity={0.45}>
					Ev Gencinin Günlüğü · yüz yakın planları (ön · 3/4 · profil)
				</text>
				{ids.map((id, r) => {
					const c = byId(id);
					return [0, 35, 90].map((v, k) => {
						const cx = 330 + k * 620 + 0;
						const cy = 70 + r * 335;
						const cid = `fc${r}${k}`;
						return (
							<g key={`${id}${v}`}>
								<rect x={cx - 280} y={cy} width={560} height={315} rx={22} fill="#fffdf8" stroke="#e4dccd" />
								<clipPath id={cid}>
									<rect x={cx - 280} y={cy} width={560} height={315} rx={22} />
								</clipPath>
								<g clipPath={`url(#${cid})`}>
									<g transform={`translate(${cx} ${cy + 62}) scale(2.2)`}>
										<Character c={c} view={v} expr={EXPRESSIONS[k === 1 ? 1 : 0]} shadow={false} />
									</g>
								</g>
								<text x={cx - 260} y={cy + 36} fontFamily={SANS} fontSize={24} fontWeight={800} fill={INK}>
									{k === 0 ? c.name : ''}
								</text>
							</g>
						);
					});
				})}
			</svg>
		</AbsoluteFill>
	);
};

// ---------- El referansı v3 (3B el) ----------
const HAND_VIEWS: {name: string; fingers: V3; palm: V3; up?: boolean}[] = [
	{name: 'El sırtı', fingers: [0, -1, 0], palm: [0, 0, -1]},
	{name: 'Avuç içi', fingers: [0, -1, 0], palm: [0, 0, 1]},
	{name: 'Başparmak yanı', fingers: [0, -1, 0.05], palm: [-1, 0, 0]},
	{name: 'Serçe yanı', fingers: [0, -1, 0.05], palm: [1, 0, 0]},
	{name: '3/4 sırt', fingers: [0.25, -0.85, 0.45], palm: [0.5, 0, -0.75]},
	{name: 'Sarkan (yandan)', fingers: [0.05, 1, 0.12], palm: [1, 0, 0.2]},
];
const HAND_ROWS: {name: string; shape: HandShape; prop?: HeldProp}[] = [
	{name: 'Gevşek', shape: 'relaxed'},
	{name: 'Açık', shape: 'open'},
	{name: 'İşaret', shape: 'point'},
	{name: 'Yumruk', shape: 'fist'},
	{name: 'Telefon', shape: 'phone'},
	{name: 'Çay bardağı', shape: 'fist', prop: 'glass'},
];
const ORTHO: Proj = {P: (p) => [p[0], p[1]], Z: (p) => p[2], dv: (d) => d};

/** Bir el: önkolla birlikte, verilen yönlerde (ekran uzayı: y aşağı, z izleyiciye) */
export const HandStudy: React.FC<{c: CharacterSpec; shape: HandShape; prop?: HeldProp; fingers: V3; palm: V3; s?: number; tilt?: number}> = ({c, shape, prop, fingers, palm, s = -1, tilt = 0}) => {
	const L = c.body.handL;
	const fr = handFrame([0, 0, 0], fingers, palm, s, prop === 'glass' ? {tilt} : undefined);
	const back = scl(norm(fingers), -L * 0.5);
	const rW = c.body.armW * 0.35;
	return (
		<g>
			<path d={hullPath([...circlePts([back[0], back[1]], rW * 1.15, 18), ...circlePts([0, 0], rW, 18)])} fill={c.colors.skin} />
			<path d={hullPath([...circlePts([back[0], back[1]], rW * 1.15, 18), ...circlePts([0, 0], rW, 18)])} fill={c.colors.skinSh} opacity={0.35} />
			<Hand3D c={c} fr={fr} pr={ORTHO} shape={shape} prop={prop} propTilt={tilt} />
		</g>
	);
};

export const HandsSheet3: React.FC<{id: string; rows?: number[]}> = ({id, rows = [0, 1, 2, 3, 4, 5]}) => {
	resetIds();
	const c = [...EV_CAST, ...CAST].find((x) => x.id === id) ?? EV_CAST[0];
	const sc = 2.3;
	const L = c.body.handL;
	const rowH = 1580 / rows.length;
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<svg width={1920} height={1800} viewBox="0 0 1920 1800">
				<Grid />
				<text x={60} y={36} fontFamily={SANS} fontSize={16} fill={INK} opacity={0.45}>
					Nasıl Yani? · El referansı v3 · 3B el (eklem eklem), sağ el · ışık sol üstten
				</text>
				<text x={60} y={100} fontFamily={SANS} fontSize={52} fontWeight={800} fill={INK}>
					Eller · {c.name}
				</text>
				{HAND_VIEWS.map((v, i) => (
					<text key={v.name} x={400 + i * 255} y={170} textAnchor="middle" fontFamily={SANS} fontSize={22} fontWeight={700} fill={INK}>
						{v.name}
					</text>
				))}
				{rows.map((ri, j) => {
					const r = HAND_ROWS[ri];
					const cy = 200 + rowH * (j + 0.5);
					return (
						<g key={r.name}>
							<line x1={60} y1={200 + rowH * (j + 1)} x2={1860} y2={200 + rowH * (j + 1)} stroke={INK} opacity={0.08} />
							<text x={60} y={cy + 8} fontFamily={SANS} fontSize={26} fontWeight={700} fill={INK}>
								{r.name}
							</text>
							{HAND_VIEWS.map((v, i) => {
								const fg: V3 = r.prop ? [[0.9, 0, -0.45], [0.9, 0, 0.45], [0.3, 0, 1], [0.3, 0, -1], [0.7, 0.3, 0.6], [0.6, -0.3, -0.6]][i] as V3 : v.fingers;
								const cen = scl(norm(fg), L * 0.45);
								return (
									<g key={v.name} transform={`translate(${400 + i * 255} ${cy + (i === 5 && !r.prop ? 45 : 0)}) scale(${sc}) translate(${-cen[0]} ${-cen[1]})`}>
										<HandStudy c={c} shape={r.shape} prop={r.prop} fingers={fg} palm={v.palm} />
									</g>
								);
							})}
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};

// ---------- Rekonstrüktif Bellek: kadro ve yüzler ----------
export const MemoryLineup: React.FC = () => {
	resetIds();
	const sc = 1.0;
	const ground = 950;
	const items: {id: string; label: string; expr: number; view: number}[] = [
		{id: 'mert', label: 'Mert (32)', expr: 1, view: 14},
		{id: 'can', label: 'Can (32)', expr: 0, view: -14},
		{id: 'mert-lise', label: 'Mert · lise (16)', expr: 2, view: 12},
		{id: 'can-lise', label: 'Can · lise (16)', expr: 0, view: -12},
	];
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<Grid />
				<text x={960} y={80} textAnchor="middle" fontFamily={SANS} fontSize={50} fontWeight={800} fill={INK}>
					Rekonstrüktif Bellek · Kadro
				</text>
				<text x={960} y={116} textAnchor="middle" fontFamily={SANS} fontSize={22} fontWeight={600} fill={INK} opacity={0.5}>
					Liseden beri arkadaş: Mert ve Can · bugün ve anılarda
				</text>
				{[0, 200, 400, 600].map((u) => (
					<line key={u} x1={60} y1={ground - u * sc} x2={1860} y2={ground - u * sc} stroke={INK} strokeWidth={1} strokeDasharray="6 8" opacity={0.16} />
				))}
				<line x1={60} y1={ground} x2={1860} y2={ground} stroke={INK} strokeWidth={1.5} opacity={0.3} />
				<line x1={960} y1={160} x2={960} y2={ground + 90} stroke={INK} strokeWidth={1} opacity={0.15} />
				{items.map((it, i) => {
					const c = byId(it.id);
					const x = 270 + i * 460;
					return (
						<g key={it.id}>
							<g transform={`translate(${x} ${ground - c.body.H * sc}) scale(${sc})`}>
								<Character c={c} expr={EXPRESSIONS[it.expr]} view={it.view} />
							</g>
							<text x={x} y={ground + 52} textAnchor="middle" fontFamily={SANS} fontSize={32} fontWeight={800} fill={INK}>
								{it.label}
							</text>
							<text x={x} y={ground + 84} textAnchor="middle" fontFamily={SANS} fontSize={18} fontWeight={600} fill={INK} opacity={0.5}>
								{c.outfit.split(',').slice(0, 2).join(',')}
							</text>
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};

export const MemoryFaces: React.FC = () => {
	resetIds();
	const ids = ['mert', 'can', 'mert-lise', 'can-lise'];
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<Grid />
				{ids.map((id, r) =>
					[0, 35, 90].map((v, k) => {
						const c = byId(id);
						const cx = 330 + k * 620;
						const cy = 20 + r * 262;
						const cid = `mf${r}${k}`;
						return (
							<g key={`${id}${v}`}>
								<rect x={cx - 280} y={cy} width={560} height={246} rx={20} fill="#fffdf8" stroke="#e4dccd" />
								<clipPath id={cid}>
									<rect x={cx - 280} y={cy} width={560} height={246} rx={20} />
								</clipPath>
								<g clipPath={`url(#${cid})`}>
									<g transform={`translate(${cx} ${cy + 38}) scale(1.75)`}>
										<Character c={c} view={v} expr={EXPRESSIONS[k === 1 ? 1 : k === 2 ? 3 : 0]} shadow={false} />
									</g>
								</g>
								<text x={cx - 262} y={cy + 34} fontFamily={SANS} fontSize={22} fontWeight={800} fill={INK}>
									{k === 0 ? `${c.name} · ${c.age}` : ''}
								</text>
							</g>
						);
					}),
				)}
			</svg>
		</AbsoluteFill>
	);
};

// ---------- Elde telefon referansı: iki el, altı bakış açısı; altta yakın plan ----------
export const PhoneSheet: React.FC<{id?: string}> = ({id = 'mert'}) => {
	resetIds();
	const c = [...EV_CAST, ...MEMORY_CAST, ...CAST].find((x) => x.id === id) ?? CAST[0];
	const views = [-60, -28, 0, 28, 60, 150];
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<svg width={2160} height={2000} viewBox="0 0 2160 2000">
				{[0, 1].map((el) => views.map((v, i) => {
					const pose = el ? mirrorPose({...POSES.telefon, view: 0}) : POSES.telefon;
					const kid = nextId('tel');
					const ch = () => <Character c={c} pose={pose} view={v} />;
					return (
						<g key={`${el}${v}`}>
							<g transform={`translate(${180 + i * 360} ${60 + el * 1000}) scale(0.62)`}>{ch()}</g>
							<clipPath id={kid}><rect x={10 + i * 360} y={560 + el * 1000} width={340} height={400} /></clipPath>
							<g clipPath={`url(#${kid})`}><rect x={10 + i * 360} y={560 + el * 1000} width={340} height={400} fill="#dfe8ea" /><g transform={`translate(${180 + i * 360} ${760 + el * 1000}) scale(2.1) translate(${-(el ? -1 : 1) * 40 * Math.cos((v * Math.PI) / 180) - 95 * Math.sin((v * Math.PI) / 180)} -235)`}>{ch()}</g></g>
							<text x={180 + i * 360} y={50 + el * 1000} textAnchor="middle" fontFamily={SANS} fontSize={24} fill={INK}>{v}°</text>
						</g>
					);
				}))}
			</svg>
		</AbsoluteFill>
	);
};

// ---------- Yaka referansı: bütün kadro, dört açı, yakın plan ----------
export const YakaSheet: React.FC = () => {
	resetIds();
	const all = [...MEMORY_CAST, ...EV_CAST, EMRE, TAYFUN, ...CAST];
	const views = [-38, 0, 32, 160];
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<svg width={2160} height={2400} viewBox="0 0 2160 2400">
				{all.map((c, i) => views.map((v, j) => {
					const x = (i % 3) * 720 + j * 178, y = Math.floor(i / 3) * 400;
					const kid = nextId('yk');
					return (
						<g key={`${c.id}${v}`}>
							<clipPath id={kid}><rect x={x + 4} y={y + 34} width={172} height={350} /></clipPath>
							<g clipPath={`url(#${kid})`}><rect x={x + 4} y={y + 34} width={172} height={350} fill="#dfe8ea" /><g transform={`translate(${x + 90} ${y - 40}) scale(1.55)`}><Character c={c} pose={{...POSES.ayakta, view: v, head: j === 2 ? {pitch: 18, roll: 5} : j === 1 ? {roll: -5} : {}, lean: j === 1 ? 8 : 0}} /></g></g>
							{j ? null : <text x={x + 8} y={y + 26} fontFamily={SANS} fontSize={22} fill={INK}>{c.id}</text>}
						</g>
					);
				}))}
			</svg>
		</AbsoluteFill>
	);
};
