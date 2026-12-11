// Ortak görünüm kanal kitine taşındı (src/Kit/Look.tsx). Bu dosya eski videolar aynı kalsın diye var.
import React from 'react';
import {Captions as KitCaptions} from '../Kit/Look';
import {CHUNKS, Chunk} from './captions';
export * from '../Kit/Look';

/** Kolektif Coşku'nun yayınlanan düzeni: üstten hizalı altyazı (top 1450). */
export const Captions: React.FC<{top?: number; hideFrom?: number; chunks?: Chunk[]}> = ({top = 1450, hideFrom, chunks = CHUNKS}) => <KitCaptions chunks={chunks} top={top} hideFrom={hideFrom} maxWidth={900} />;
