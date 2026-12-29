import {Composition, registerRoot} from 'remotion';
import {FPS, SURE} from './dunya/kurgu';
import {Film, Film2} from './Film';
import {P2} from './dunya/bolum2';
import {Karakter} from './Karakter';

const Kok: React.FC = () => (
	<>
		<Composition id="Bolum01" component={Film} width={1080} height={1920} fps={FPS} durationInFrames={SURE * FPS} />
		<Composition id="Bolum02" component={Film2} width={1080} height={1920} fps={FPS} durationInFrames={P2.son * FPS} />
		<Composition id="Bolum02Kareler" component={Film2} width={1080} height={1920} fps={FPS} durationInFrames={48} defaultProps={{anlar: [6.8, 11.5, 18.5, 23.5, 30, 37, 43, 50, 58.4, 66, 73.5]}} />
		<Composition id="Karakter" component={Karakter} width={1080} height={1920} fps={FPS} durationInFrames={244} defaultProps={{yuruyus: false}} />
		<Composition id="Yuruyus" component={Karakter} width={540} height={960} fps={FPS} durationInFrames={132} defaultProps={{yuruyus: true}} />
	</>
);

registerRoot(Kok);
