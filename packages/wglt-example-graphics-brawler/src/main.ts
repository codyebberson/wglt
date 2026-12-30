import { App } from './app';
import { preloadAllSounds } from './sounds';

preloadAllSounds().catch(console.error);
new App();
