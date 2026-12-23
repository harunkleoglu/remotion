// Bölüm 3 görsel taslağı: her kare bir çekimin anahtar karesi (0–6).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {resetIds} from '../Cast/paint';
import {KeremBalkon, Post, POSTS, VideoAraba, VideoBuz, VideoDusus, VideoEmre, Yazili} from './b3common';

export const B3Taslak: React.FC = () => {
	resetIds();
	const i = useCurrentFrame();
	return [
		<Post key={0} {...POSTS.dusus} count={12408}><VideoDusus f={0} /></Post>,
		<KeremBalkon key={1} f={12} />,
		<Post key={2} {...POSTS.araba} count={31077}><VideoAraba f={0} /></Post>,
		<Post key={3} {...POSTS.buz} count={27650}><VideoBuz f={0} /></Post>,
		<Yazili key={4} f={0} />,
		<Post key={5} {...POSTS.emre} count={214} sticker="YENİ YOLCULUK!"><VideoEmre f={0} /></Post>,
		<VideoEmre key={6} f={0} push={2.1} origin="540px 1420px" />,
	][i];
};
