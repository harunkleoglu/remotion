import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {IC} from './dunya/icmekan';

const DAKTILO = "'Courier New', 'Liberation Mono', monospace";

/** Daktilo gibi harf harf yazılan yer ve tarih bilgisi */
const Kunye: React.FC<{metin: string; bas: number; son: number}> = ({metin, bas, son}) => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	if (t < bas || t > son) return null;
	const n = Math.floor((t - bas) * 15);
	return (
		<div style={{position: 'absolute', left: 90, bottom: 420, fontFamily: DAKTILO, fontWeight: 700, fontSize: 46, lineHeight: 1.45, whiteSpace: 'pre', color: '#e9e2d0', textShadow: '0 0 14px rgba(0,0,0,.9)', opacity: interpolate(t, [son - 0.6, son], [1, 0], {extrapolateLeft: 'clamp'})}}>
			{metin.slice(0, n)}
			{n < metin.length + 6 || Math.floor(t * 2) % 2 ? '▌' : ''}
		</div>
	);
};

const Baslik: React.FC = () => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	if (t < IC.son) return null;
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: "'Liberation Serif', 'Times New Roman', serif", color: '#e9e2d0', opacity: interpolate(t, [IC.son + 0.1, IC.son + 0.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
			<div style={{borderTop: '4px solid', borderBottom: '4px solid', padding: '34px 10px', textAlign: 'center', fontWeight: 700, fontSize: 118, lineHeight: 1.08}}>YARININ<br />GAZETESİ</div>
		</AbsoluteFill>
	);
};

export const Yazilar: React.FC = () => (
	<>
		<Kunye metin={'İSTANBUL\n14 KASIM 1979'} bas={1.3} son={5.6} />
		<Baslik />
	</>
);
