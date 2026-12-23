// Yarı gerçekçi stilin boyama temeli: kontursuz, yumuşak ışık-gölge. Işık sol üstten.
import React from 'react';

let uid = 0;
let scope = '';
/** Her SVG render'ının başında çağır (clip/filter kimlikleri). Aynı anda iki sahne görünüyorsa (geçiş, döngü) farklı ad ver. */
export const resetIds = (name = '') => {
	uid = 0;
	scope = name;
};
export const nextId = (p: string) => `${scope}${p}${uid++}`;

/** Yumuşak gölgeli parça: taban gölge rengi, ışıklı renk sol-üste kaydırılıp bulanıklaştırılır. */
export const S: React.FC<{d: string; fill: string; sh?: string; off?: [number, number]; blur?: number; opacity?: number}> = ({d, fill, sh, off = [-9, -7], blur = 6, opacity}) => {
	if (!d) return null;
	if (!sh) return <path d={d} fill={fill} opacity={opacity} />;
	const id = nextId('cs');
	const fid = nextId('cf');
	return (
		<g opacity={opacity}>
			<clipPath id={id}>
				<path d={d} />
			</clipPath>
			<filter id={fid} x="-30%" y="-30%" width="160%" height="160%">
				<feGaussianBlur stdDeviation={blur} />
			</filter>
			<path d={d} fill={sh} />
			<g clipPath={`url(#${id})`}>
				<path d={d} fill={fill} transform={`translate(${off[0]} ${off[1]})`} filter={`url(#${fid})`} />
			</g>
		</g>
	);
};

export const rr = (x: number, y: number, w: number, h: number, r: number) =>
	`M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
