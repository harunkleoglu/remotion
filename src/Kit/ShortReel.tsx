// Kanal kiti: 9:16 Shorts iskeleti. Sahneleri sırayla oynatır, geçişleri, renk düzeltmeyi, altyazıyı,
// sesleri ve ilk kareye dönen döngüyü (loop) kendisi yapar. Video yalnızca sahne listesini verir.
import React from 'react';
import {AbsoluteFill, Audio, Freeze, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Captions, clamp, Grade} from './Look';
import {Engage} from './Scenes';
import type {Chunk} from './types';

export type Shot = {
	/** Başlangıç (sn). Genelde timing.ts'teki T.<sahne>. İlk sahne 0 olmalı. */
	at: number;
	node: React.ReactNode;
	/** Önceki sahneden çapraz geçiş (kare). 0 = kesme. */
	fade?: number;
};
export type Sfx = {at: number; src: string; volume?: number};

/** Seslendirme süresinden video süresi (kare): sona döngü için kısa bir kuyruk eklenir. */
export const reelFrames = (voEnd: number, tail = 0.98) => Math.round((voEnd + tail) * 30);

export const ShortReel: React.FC<{
	/** public/ altındaki klasör (ör. "hypnic"). */
	dir: string;
	shots: Shot[];
	chunks: Chunk[];
	/** Toplam süre (kare). */
	duration: number;
	/** İlk karenin donmuş kopyasının belirmeye başladığı kare (varsayılan: son 29 kare). */
	loopFrom?: number;
	voice?: string;
	music?: string | null;
	musicVolume?: number;
	sfx?: Sfx[];
	vignette?: number;
	/** Etkileşim kapanışı: yorum/beğen/takip simgelerinin yandığı anlar (sn), seslendirmedeki çağrıyla eş zamanlı. */
	engage?: [number, number, number];
	/** Etkileşim simgelerinin dikey konumu (px). */
	engageTop?: number;
	/** Simgelerin kaybolduğu kare (varsayılan: döngü başlangıcı). */
	engageHide?: number;
}> = ({dir, shots, chunks, duration, loopFrom = duration - 29, voice = 'voiceover.mp3', music = 'music.mp3', musicVolume = 0.22, sfx = [], vignette = 0.6, engage, engageTop, engageHide = loopFrom}) => {
	const frame = useCurrentFrame();
	const starts = shots.map((s) => Math.round(s.at * 30));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{shots.map((sh, i) => {
				const from = starts[i];
				const end = i + 1 < shots.length ? starts[i + 1] + (shots[i + 1].fade ?? 0) : duration;
				return (
					<Sequence key={i} from={from} durationInFrames={Math.max(1, end - from)}>
						<FadeIn frames={sh.fade ?? 0}>{sh.node}</FadeIn>
					</Sequence>
				);
			})}
			{/* Döngü: son karede ilk kare görünür, video başa sardığında fark edilmez */}
			<Sequence from={loopFrom}>
				<AbsoluteFill style={{opacity: interpolate(frame, [loopFrom, duration - 4], [0, 1], clamp)}}>
					<Freeze frame={0}>{shots[0].node}</Freeze>
				</AbsoluteFill>
			</Sequence>
			<Grade vignette={vignette} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 66%, rgba(0,0,0,0.5) 80%, rgba(0,0,0,0.3) 100%)', pointerEvents: 'none'}} />
			{engage ? <Engage at={engage.map((t) => Math.round(t * 30)) as [number, number, number]} hideAt={engageHide} top={engageTop} /> : null}
			<Captions chunks={chunks} hideFrom={loopFrom - 6} />
			<Audio src={staticFile(`${dir}/${voice}`)} />
			{music ? <Audio src={staticFile(`${dir}/${music}`)} volume={musicVolume} /> : null}
			{sfx.map((s, i) => (
				<Sequence key={i} from={Math.max(0, Math.round(s.at * 30))} layout="none">
					<Audio src={staticFile(`${dir}/${s.src}`)} volume={s.volume ?? 0.4} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};

const FadeIn: React.FC<{frames: number; children: React.ReactNode}> = ({frames, children}) => {
	const f = useCurrentFrame();
	return <AbsoluteFill style={{opacity: frames ? interpolate(f, [0, frames], [0, 1], clamp) : 1}}>{children}</AbsoluteFill>;
};
