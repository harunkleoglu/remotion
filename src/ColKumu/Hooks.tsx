// Çöl kumu · kapak: başlık 4:5 ve 3:4 kırpmanın içinde kalır.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Txt} from '../Bread/Hooks';
import {Hook} from './Shots';

export const ColKapak: React.FC = () => <AbsoluteFill><AbsoluteFill style={{transform: 'translateY(70px) scale(1.1)'}}><Hook cover /></AbsoluteFill><Txt top={330} a="ÇÖLLER NEDEN" b="KUMLA KAPLI?" size={122} /></AbsoluteFill>;
