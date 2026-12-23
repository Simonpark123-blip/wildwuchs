import {game} from '../engine.js';
import {garden,run,retry,enterArea} from '../levels.js';
import {backdrop,label,picture,INK,menuButton,fadeIn} from '../interface.js';

export function outcome(won:boolean){
    return {name:won?'win':'lose',enter(){
        backdrop(true);
        picture('result',640,321,552);
        picture('flourish',640,162,200);
        picture(won?'amulet':'gardener',640,156,98);
        label(won?'Der Garten blüht!':'Zeit zum Ausruhen',640,254,51,INK,false);
        label(won?'Der Talisman ist wieder am Steintor.':'Dir ist die Kraft ausgegangen.',640,317,27,INK,false);
        label(won?'Gesundheit  '+Math.ceil(run.hp)+' / 100':'Dein Garten bleibt erhalten.',640,380,25,INK,false);
        label('Verbrauchte Kräuter  '+run.used,640,417,25,INK,false);
        menuButton('nochmal',won?'Nochmal spielen':'Neu starten',549,()=>{
            if(won){Object.assign(run,garden());enterArea(0);}else retry();
        },'good',70,'restart');
        menuButton('auswahl','Zur Levelauswahl',637,()=>game.scenes.go('levels'),'brown',56);
        game.sound.play(won?'victory':'sleep');
        fadeIn();
    }};
}
