import {game} from './engine.js';
import {run,garden,clearArea,enterArea,takeTreasure,finish,save,unlock,dropDew,HERBS,tiles} from './levels.js';

function jump(n:number,back=false){
    Object.assign(run,garden());
    for(let i=0;i<n;i++)clearArea(i);
    run.open=run.area=n;
    run.hp=100-4*n;
    run.used=n+(n===4?6:0);
    run.herbs=[Number(n>0),Number(n>2),Number(n>1),n===4?5:0];
    if(back){clearArea(4);takeTreasure();}
    enterArea(n,back);
}
export function addDebugControls(){
    game.inspect.state(()=>run);
    const add=(name:string,does:string,fn:(arg:string)=>void,args='')=>{
        game.cheats.add({name,does,args,run:x=>{fn(x??'');return name+' '+(x??'');}});
    };
    add('level','Gebiet aufrufen',x=>jump(Math.max(0,Math.min(4,(parseInt(x)||1)-1))),'1–5');
    add('return-trip','Mit dem Talisman zurückgehen',()=>jump(4,true));
    add('screen','Endbild zeigen',x=>game.scenes.go(x==='lose'?'lose':'win'),'win / lose');
    add('give','Gegenstand in den Beutel legen',x=>{
        const i=HERBS.findIndex(h=>h.toLowerCase()===x.toLowerCase());
        if(i>=0)run.herbs[i]++;
        if(x==='Samenpäckchen')run.seeds++;
        if(x==='upgraded-spaten')run.trade=Math.max(1,run.trade);
        if(x==='Runensymbol'){
            const r=run.runes.indexOf(false);if(r>=0)run.runes[r]=true;
        }
        save();
    },'Gegenstand');
    add('heal','Gesundheit auffüllen',()=>{run.hp=100;save();});
    for(const [name,prop,does] of [
        ['infinite-health','infinite','Volle Lebenskraft'],['invincible','invincible','Gefahren umgehen'],['fast-growth','fast','Sofort reif'],
    ] as const){
        game.cheats.add({name,does,args:'on / off',on:()=>run[prop],run:x=>{run[prop]=x?x==='on':!run[prop];}});
    }
    add('unlock-all','Alle Inseln freischalten',()=>{run.open=4;save();});
    add('spawn-tau','Goldenen Tau herbeirufen',()=>dropDew());
    add('win-level','Gebiet abschließen',()=>{
        if(run.talisman){run.back=0;run.area=0;run.pos=tiles().indexOf('s');finish();return;}
        clearArea(run.area);run.target=-1;unlock();
        if(run.area===4)takeTreasure();
        save();game.scenes.go('play');
    });
    add('lose-health','In Ohnmacht fallen',()=>{run.hp=0;game.scenes.go('play');});
}

