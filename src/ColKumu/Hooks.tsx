// Çöl kumu · tasarım sayfası: deve, yolcular, su aygırı, kaya, piramit (yalnız kontrol için).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {resetIds} from '../Cast/paint';
import {Layer} from '../EvGenci/props';
import {Deve, Gok, ISIK, Kaya, Kumul, Piramit, SuAygiri, Zemin} from './parts';

export const ColKumuTasarim: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const i = ISIK.dogus;
	return <AbsoluteFill><Gok i={i} /><Layer><Kumul x0={-300} tx={700} ty={760} x1={1500} y0={1240} r={i.orta} sirt={i.sirt} iz /><Piramit x={240} y={1190} w={420} kirik /><Zemin y={1220} r={i.yakin} sirt={i.sirt} kay={f * 10} /><Deve x={470} y={1420} s={0.86} yol={f * 10} f={f} /><Kaya x={230} y={1860} s={0.6} catlak={1} /><SuAygiri x={760} y={1860} s={0.6} f={f} agiz={f > 20 ? 1 : 0} /></Layer></AbsoluteFill>;
};
