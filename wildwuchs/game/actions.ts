import {game} from './engine.js';
import {AREAS,HERBS,TOOLS,DANGERS,REQUESTS,TUNE,run,tiles,beds,hazard,dist,save,unlock,trade,route,enterArea,takeTreasure,finish,xAt,yAt} from './levels.js';

export const RUNE_ORDER=[2,0,1];
export const toolName=(i:number)=>i===2&&run.trade?'Goldspaten':TOOLS[i];
export const counter=(i:number)=>Math.min(i,3);
export const here=()=>run.talisman&&run.back===run.area;
export const request=()=>REQUESTS[run.trade===3?1:run.trade];
export const witchHere=()=>run.area===3||run.trade>=2&&run.seeds===0&&run.talisman;
export function hint(){
    const a=run.area, t=tiles(),d=t.findIndex(v=>/^[0-4]$/.test(v));
    if(run.target>=0)return 'Wähle das passende Kraut für „'+DANGERS[hazard(run.target)]+'“.';
    if(run.talisman&&!here())return 'Der Talisman wartet hier: '+AREAS[run.back]+'.';
    if(a===3&&run.trade<3)return 'Waldhexe: '+request().need.map(n=>HERBS[n]).join(' + ')+' für '+request().prize+'.';
    if(a===0&&!run.talisman&&d>=0&&run.herbs[0]===0){
        const field=Object.values(beds()).find(b=>b.herb===0);
        if(field?.growth===1)return 'Ernte die Kamille mit einem Klick auf die Blüten.';
        if(field)return field.wet?'Die Kamille wächst. Gleich kannst du sie ernten!':'Wähle die Gießkanne und gieße den Keimling.';
        if(!t.includes(':'))return 'Klicke mit der Hacke auf das Unkraut neben dem Weg.';
        return 'Wähle Kamillensamen links und pflanze sie in braune Erde.';
    }
    const block=a===2?[36,25,16,40].map(i=>t[i]).find((v,i)=>'wr'.includes(v)&&(i!==3||d<0)):t.find(v=>'wrb'.includes(v));
    if(block)return block==='w'?'Lege die überwucherten Wegsteine mit der Hacke frei.':
        block==='b'?'Räume den großen Fels mit dem Goldspaten weg.':'Lege mit dem Spaten den versteckten Weg frei.';
    if(d>=0){
        const i=counter(hazard(d));
        if(i===3&&run.seeds===0&&!run.herbs[3]&&witchHere()&&!Object.values(beds()).some(b=>b.herb===3))
            return 'Klicke auf das leere Samenpäckchen für den Hexentausch.';
        return run.herbs[i]?'Klicke auf „'+DANGERS[hazard(d)]+'“ und wähle '+HERBS[i]+'.':
            'Pflanze und ernte '+HERBS[i]+' gegen '+DANGERS[hazard(d)]+'.';
    }
    if(here())return a===0?'Bring den Talisman zum Steintor ganz links.':'Gehe mit dem Talisman links nach '+AREAS[a-1]+'.';
    if(a>0&&a<4&&!run.runes[a-1])return 'Suche den glitzernden Fels. Darunter liegt eine Rune.';
    if(a===4){
        if(!run.runes.every(Boolean))return 'Eine Rune fehlt noch. Suche im Gebiet „'+AREAS[run.runes.indexOf(false)+1]+'“.';
        if(run.placed===3)return 'Nimm den goldenen Talisman aus dem Tresor.';
        if(run.trade<3)return 'Tausche bei der Waldhexe Kräuter gegen das Runenbild.';
        return 'Wähle unten rechts die Runen in der Reihenfolge des Bildes.';
    }
    if(a===0&&!run.rested)return 'Raste mit Kamille auf der Bank oder folge dem Pfeil rechts.';
    return 'Der Weg ist frei! Folge dem Pfeil nach '+AREAS[a+1]+'.';
}
export function tileTip(i:number){
    const t=tiles()[i],b=beds()[i],d=hazard(i);
    if(run.dew===i)return 'Goldener Tau · Lässt die Kräuter in der Nähe sofort reifen.';
    if(b)return HERBS[b.herb]+(b.growth===1?' · Jetzt ernten!':b.wet?' · Gegossen, wächst schnell.':' · Mit der Gießkanne gießen.');
    if(d>=0)return DANGERS[d]+' · '+HERBS[counter(d)]+' hilft. Halte Abstand!';
    if(t==='s')return run.area?'Zurück nach '+AREAS[run.area-1]:'Steintor · Bring den Talisman hierher zurück.';
    if(t==='e')return run.area<4?'Weiter nach '+AREAS[run.area+1]:run.placed<3?'Tresortür · Drei Runen öffnen das Schloss.':run.talisman?'Die Torkammer ist leer.':'Talisman · Zum Aufheben klicken.';
    const help:Record<string,string>={'.':'Wegstein · Zum Gehen klicken.',u:'Unkraut · Mit der Hacke ein Beet anlegen.',w:'Unkraut · Mit der Hacke den Weg freilegen.',
        r:'Fels · Mit dem Spaten den Weg freilegen.',f:'Fels · Mit dem Spaten ein Beet anlegen.',R:'Runenfels · Grabe mit dem Spaten.',H:'Runenfels · Erst das Wildschwein besänftigen, dann graben.',
        b:'Großer Fels · Du brauchst den Goldspaten der Waldhexe.',':':'Erde · Wähle ein Samenpäckchen und pflanze hier.',
        C:'Hexenhütte · Die Waldhexe tauscht Kräuter.',W:'Waldhexe · Klicke zum Tauschen.',B:'Gartenbank · Eine Kamille schenkt dir neue Kraft.',
        '~':'Meer · Hier kannst du nicht gehen.',t:'Gebüsch',a:'Ruinenbogen',c:'Säulenstumpf'};
    return help[t]||'';
}
export type Feedback=(message:string,sound?:string,i?:number)=>void;
export function burst(i:number,water=false){
    game.particles.burst({x:xAt(i),y:yAt(i),count:14,layer:'front',frame:water?'particle:disc':'particle:petal',
        color:water?['#cafeff','#46cdff']:['#ffff9a','#abf862','#ffeba2'],speed:[45,130],lifespan:[.24,.58]});
}
export function chooseHerb(h:number,say:Feedback){
    const i=run.target;
    if(!run.herbs[h]){say(HERBS[h]+' fehlt im Beutel.','wrong');return;}
    if(i<0){run.selected=h;run.tool=-1;say(HERBS[h]+' gewählt. Klicke auf eine Gefahr.');return;}
    run.herbs[h]--;run.used++;
    const d=hazard(i);
    run.target=run.selected=-1;
    if(counter(d)!==h){
        game.feel.shake(3,.19);
        say('Das hilft hier nicht. Versuche es mit '+HERBS[counter(d)]+'.','wrong');
    }else{
        tiles()[i]='.';
        if(d===3){
            const boar=game.spawn({id:'schlafend',texture:'danger',frame:3,x:xAt(i),y:yAt(i),layer:'world',z:3});
            game.tween.to(boar,{rot:2.9,y:yAt(i)+75,alpha:0},{duration:.68,ease:'easeOutQuad',onComplete:()=>boar.destroy()});
        }
        say(d===3?'Das Wildschwein schläft. Die Abkürzung ist frei!':DANGERS[d]+' besänftigt!','safe',i);
        unlock();
    }
    save();
}
export function doTrade(say:Feedback){
    const q=request();
    if(!trade()){say('Bringe mir '+q.need.map(i=>HERBS[i]).join(' und ')+'.','wrong');return;}
    say(q.prize==='Baldriansamen'?'Du erhältst sechs Baldriansamen!':q.prize+' erhalten!','unlock',run.area===3?tiles().indexOf('W'):run.pos);
}
export function chooseRune(r:number,say:Feedback){
    if(run.area!==4||run.placed>=3){say(run.runes[r]?'Rune gefunden!':'Suche in diesem Gebiet: '+AREAS[r+1]);return;}
    if(!run.runes[r]){say('Diese Rune liegt noch hier: '+AREAS[r+1]+'.','wrong');return;}
    if(RUNE_ORDER[run.placed]!==r){say('Diese Rune passt hier nicht. Schau auf das Runenbild.','wrong');return;}
    run.placed++;save();
    say(run.placed===3?'Der Tresor öffnet sich!':'Eine Rune rastet ein.','unlock',tiles().indexOf('e'));
}
export function act(i:number,say:Feedback,walk:(i:number,done:()=>void)=>void){
    const a=run.area,t=tiles()[i],b=beds()[i],d=hazard(i);
    if(i===run.dew){
        for(const [key,crop] of Object.entries(beds()))if(dist(+key,i)<=2.5)crop.growth=1;
        run.dew=-1;say('Goldener Tau! Die Kräuter ringsum sind reif.','unlock',i);
    }else if(d>=0&&!run.invincible){
        run.target=i;
        if(run.selected>=0)chooseHerb(run.selected,say);
        else{
            say('Wähle jetzt ein Kraut rechts in deinem Beutel.');
            const close=tiles().map((_,k)=>k).find(k=>dist(i,k)===1&&tiles()[k]==='.'&&route(run.pos,k).length);
            if(close!==undefined)walk(close,()=>{});
        }
    }else if(b){
        if(b.growth===1){
            run.herbs[b.herb]++;delete beds()[i];say(HERBS[b.herb]+' geerntet!','harvest',i);
        }else if(run.tool===1){
            b.wet=true;say('Frisch gegossen!','water');burst(i,true);
        }else say('Mit Wasser wächst dein Kraut schneller.','pick');
    }else if('uwrfRbH'.includes(t)){
        const hoe=t==='u'||t==='w';
        if(t==='H'&&tiles().includes('3')){say('Das Wildschwein bewacht den Runenfels.','wrong');return;}
        if((t==='H'||t==='b')&&!run.trade){say('Die Waldhexe hat einen stärkeren Spaten.','wrong');return;}
        if(run.tool!==(hoe?0:2)){say('Dafür brauchst du '+(hoe?'die Hacke.':'den Spaten.'),'wrong');return;}
        if(a===2&&'wr'.includes(t)&&![i-1,i+1,i-11,i+11].some(k=>tiles()[k]==='.'&&route(tiles().indexOf('s'),k).length)){
            say('Beginne links und räume den Weg der Reihe nach frei.','wrong');return;
        }
        const rune=t==='R'||t==='H';
        tiles()[i]='wrb'.includes(t)?'.':':';
        if(rune)run.runes[a-1]=true;
        say(rune?'Eine Rune gefunden!':tiles()[i]==='.'?'Ein Wegstein!':'Hier kannst du säen.',rune?'unlock':'clear',i);
        unlock();
    }else if(t===':'){
        const h=run.tool-3;
        if(h<0){say('Wähle links ein Samenpäckchen.','wrong');return;}
        if(h===3&&!run.seeds){say('Baldriansamen gibt es bei der Waldhexe.','wrong');return;}
        if(h===3)run.seeds--;
        beds()[i]={herb:h,wet:false,growth:0};say(HERBS[h]+' gesät.','plant',i);
    }else if(t==='B'){
        if(!run.herbs[0]){say('Ernte eine Kamille für die Rast.','wrong');return;}
        run.herbs[0]--;run.used++;run.rested=true;run.hp=Math.min(100,run.hp+TUNE.rest);
        say('Eine wohltuende Pause!','rest',i);
    }else if(t==='W'||t==='C')doTrade(say);
    else if(t==='.'||t==='s'||t==='e'||(d>=0&&run.invincible)){
        if(t==='e'&&a===4&&run.placed<3){say('Setze die drei Runen unten rechts ein.','pick');return;}
        walk(i,()=>{
            if(t==='s'&&a===0){
                if(here())finish();else say('Finde den Talisman in der Torkammer.');
            }else if(t==='s'){
                if(here())run.back--;
                enterArea(a-1,true);
            }else if(t==='e'&&a===4&&!run.talisman){
                takeTreasure();game.scenes.go('play');
            }else if(t==='e'&&a<4){
                unlock();if(run.open>a)enterArea(a+1);
            }else save();
        });
    }else if(tileTip(i))say(tileTip(i));
    save();
}
