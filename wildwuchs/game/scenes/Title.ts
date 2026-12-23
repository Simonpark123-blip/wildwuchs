import {game} from '../engine.js';
import {AREAS,enterArea,garden,run,clearArea} from '../levels.js';
import {label,menuButton,picture,backdrop,fadeIn} from '../interface.js';

export const Title={name:'title',enter(){
    backdrop();
    picture('sign',640,208,720);
    for(const x of [307,973])picture('flourish',x,261,175,0,'blumen',2);
    picture('flourish',640,123,190);
    const logo=label('Wildwuchs',640,201,125,'#fff0a0');
    game.tween.from(logo,{scale:.72,alpha:0},{duration:.55,ease:'easeOutBack'});
    menuButton('spielen','Spielen',384,()=>game.scenes.go('levels'),'good',84,'play');
    menuButton('weiter','Fortsetzen',479,()=>{
        if(run.won)game.scenes.go('win');
        else if(run.hp<=0)game.scenes.go('lose');
        else game.scenes.go('play');
    },'brown',65,undefined,!game.save.read('garden3',null));
    fadeIn();
}};

export const Levels={name:'levels',enter(){
    backdrop(true);
    label('Levelauswahl',640,81,69,'#ffec92');
    AREAS.forEach((name,n)=>{
        const locked=n>run.open;
        const y=188+n*87;
        menuButton('gebiet-'+(n+1),name,y,()=>{
            if(run.won){
                Object.assign(run,garden(),{open:run.open});
                for(let i=0;i<n;i++)clearArea(i);
            }
            if(n===run.area && run.hp>0)game.scenes.go('play');
            else{if(run.hp<=0)run.hp=100;enterArea(n,run.talisman&&run.back===n);}
        },n===run.area?'good':'brown',70,locked?'padlock':undefined,locked);
    });
    menuButton('zurueck','Zurück',642,()=>game.scenes.go('title'),'blue',57,'back');
    fadeIn();
}};
