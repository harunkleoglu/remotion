import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCrf(20);
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer('angle'); // ekran kartı yoksa: --gl=swangle
Config.setDelayRenderTimeoutInMilliseconds(300000);
