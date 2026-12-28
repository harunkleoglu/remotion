import {Composition, registerRoot} from 'remotion';
import {FPS, SURE} from './dunya/kurgu';
import {Film} from './Film';
import {Karakter} from './Karakter';

const Kok: React.FC = () => (
	<>
		<Composition id="Bolum01" component={Film} width={1080} height={1920} fps={FPS} durationInFrames={SURE * FPS} />
		<Composition id="Karakter" component={Karakter} width={1080} height={1920} fps={FPS} durationInFrames={244} />
	</>
);

registerRoot(Kok);
