import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SANS} from '../Kit/Look';

// Alarmdan Önce Uyanmak: bu videoya özel sahneler. Ortak sahneler (HookCard, NameCard, ListCard, Brain, simgeler) src/Kit'te.

export const Placeholder: React.FC<{label: string}> = ({label}) => (
	<AbsoluteFill style={{background: 'linear-gradient(180deg, #0b1228, #06080f)', alignItems: 'center', justifyContent: 'center'}}>
		<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.35)'}}>{label}</div>
	</AbsoluteFill>
);
