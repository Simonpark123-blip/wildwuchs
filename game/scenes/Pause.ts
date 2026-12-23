import {game} from '../engine.js';
import {retry} from '../levels.js';

export const Pause={name:'pause',enter(){
    game.ui.panel({anchor:'center',w:1280,h:720,safeArea:false,style:{fill:'#102621ad',radius:0,border:0,bevel:0,gloss:0,shadow:0}});
    const menu=game.ui.window({anchor:'center',w:440,h:'auto',title:'Pause',titleHeight:62,layout:{padding:24,gap:14,align:'stretch'}});
    game.ui.button({parent:menu,h:69,text:'Weiter',style:'good',icon:'play',onClick:()=>game.scenes.pop()});
    game.ui.button({parent:menu,h:66,text:'Neu starten',icon:'restart',onClick:retry});
    const sound=game.ui.button({parent:menu,h:66,text:game.sound.muted?'Ton an':'Ton aus',onClick:()=>{
        if(game.sound.muted)game.commands.unmute();else game.commands.mute();
        game.save.write('stumm',game.sound.muted);
        sound.ui.text=game.sound.muted?'Ton an':'Ton aus';
    }});
    game.ui.button({parent:menu,h:66,text:'Zur Levelauswahl',icon:'home',onClick:()=>game.scenes.go('levels')});
    game.tween.from(menu.ui,{y:-120},{duration:.26,ease:'easeOutBack'});
    game.step('pause',()=>{if(game.input.keyPressed('Escape')||game.input.keyPressed('KeyP'))game.scenes.pop();});
}};
