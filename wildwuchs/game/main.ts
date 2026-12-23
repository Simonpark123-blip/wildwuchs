import {game} from './engine.js';
import assets from './assets.json';
import {paintArt} from './art.js';
import {score} from './music.js';
import {garden,run} from './levels.js';
import {addDebugControls} from './debug.js';
import {Title,Levels} from './scenes/Title.js';
import {Play} from './scenes/Play.js';
import {outcome} from './scenes/GameOver.js';
import {Pause} from './scenes/Pause.js';

game.ui.theme='wood';
paintArt();
score();
await game.assets.load(assets,{pack:'title'});
Object.assign(run,game.save.read('garden3',garden()));
for(const scene of [Title,Levels,Play,Pause,outcome(true),outcome(false)])game.scenes.register(scene);
addDebugControls();
await game.start();
if(game.save.read('stumm',false))game.commands.mute();
game.sound.loop('meadow');
game.scenes.go('title');
game.assets.load(assets,{pack:'game'});

