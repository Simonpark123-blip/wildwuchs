import {game} from './engine.js';
import {AREAS,HERBS,run,hazard,TOOLS} from './levels.js';
import {type Feedback,chooseHerb,chooseRune,doTrade,here,hint,request,RUNE_ORDER,toolName,witchHere,counter} from './actions.js';
import {label,INK,picture,mute} from './interface.js';

const TOOL_X=54,TOOL_Y=178,ITEM_Y=322,ITEM_GAP=95,MAP_X=1163;
const itemY=(h:number)=>ITEM_Y+h*ITEM_GAP;
const runeX=(r:number)=>1108+r*55;
export function hud(say:Feedback){
    picture('bag',118,376,212);
    label('Wildwuchs',118,39,41,'#ffe57a');
    label('Beutel',118,110,33,'#ffe29b');
    const slots=TOOLS.map((_,n)=>{
        const x=TOOL_X+n*64;
        const slot=picture('slot',x,TOOL_Y,58,0,'werkzeug-'+n);
        const tool=picture('tool',x,TOOL_Y,50,n,'geraet-'+n,1);
        return {slot,tool};
    });
    const selection=label('',118,228,23);
    label('Samen',69,268,20,'#ffdb8d');
    label('Ernte',168,268,20,'#ffdb8d');
    const items=HERBS.map((name,h)=>{
        const y=itemY(h);
        const seed=picture('slot',65,y,58,0,'samen-'+h);
        const packet=picture('packet',65,y,52,h,'packung-'+h,1);
        const herb=picture('slot',164,y,58,0,'kraut-'+h);
        picture('herb',164,y-3,51,h,'ernte-'+h,1);
        const count=label('0',187,y+17,24);
        const amount=label('0',88,y+17,21);
        label(name,118,y+43,20);
        return {seed,herb,count,amount,packet};
    });
    picture('health',640,43,383);
    const heart=picture('heart',486,43,55,0,'herz',2);
    const hp=game.bars.create({x:661,y:50,width:286,height:19,style:'glossy',max:100,value:run.hp,fill:'#98d847',zones:[{below:.26,fill:'#f65747',pulse:2}]});
    const health=label('Gesundheit',663,27,19);
    label(AREAS[run.area],332,46,34,'#fff2bf');
    game.ui.pauseButton({id:'pause'});
    mute();
    picture('map',MAP_X,306,200);
    label('Inselkarte',MAP_X,110,29,INK,false);
    picture('chart',MAP_X,326,162,0,'karte',1);
    const marks=AREAS.map((_,n)=>{
        const j=4-n,x=MAP_X+(j%2?26:-26),y=187+j*69;
        const mark=picture('padlock',x,y,45,0,'insel-'+n,2);
        if(n===run.area)picture('gardener',x,y-3,51,0,'standort',3);
        label(String(n+1),x+(j%2?-49:49),y,23);
        return mark;
    });
    picture('runes',MAP_X,609,198);
    const runeTitle=label('Runen',MAP_X,579,24,'#ffe89a');
    const runes=[0,1,2].map(n=>picture('rune',runeX(n),622,55,n,'rune-'+n,1));
    if(run.talisman)picture('amulet',887,48,59).alpha=here()?1:.5;
    if(run.area===4){
        RUNE_ORDER.forEach((v,n)=>{
            const r=picture('rune',884+n*43,289,45,v,'fassung-'+n,4);
            game.step('fassung-'+n,()=>{r.alpha=n<run.placed?1:.27;});
            if(run.trade===3)picture('rune',913+n*44,106,46,v,'bild-'+n,4);
        });
        if(run.trade===3)label('Runenbild',958,68,22);
    }
    const bubble=picture('bubble',583,148,346,0,'tausch',5);
    const rhyme=label('',583,114,21,INK,false);
    const rhyme2=label('',583,139,21,INK,false);
    const reward=label('',629,175,19,INK,false);
    const needs=[0,1].map(n=>picture('herb',472+n*42,175,47,0,'wunsch-'+n,6));
    picture('tip',640,666,790);
    const goal=label('',640,650,24,INK,false);
    const tip=label('',640,678,20,'#784128',false);
    const seedHelp=(h:number)=>h===3&&run.seeds===0?
        (witchHere()?'Waldhexe · Minze und Kamille gegen sechs Samen tauschen.':'Baldriansamen · Bei der Waldhexe erhältlich.'):
        HERBS[h]+' · Samen wählen und auf braune Erde klicken.';
    function hit(x:number,y:number,click:boolean){
        const n=Math.round((x-TOOL_X)/64);
        if(n>=0&&n<=2&&Math.abs(y-TOOL_Y)<31&&Math.abs(x-TOOL_X-64*n)<31){
            if(click){run.target=run.selected=-1;run.tool=n;say(toolName(n)+' gewählt.');}
            return toolName(n)+' · '+['Entfernt Unkraut.','Lässt Kräuter schneller wachsen.',run.trade?'Räumt auch große Felsen weg.':'Räumt Felsen weg.'][n];
        }
        const h=Math.round((y-ITEM_Y)/ITEM_GAP);
        if(h>=0&&h<4&&x>24&&x<210&&Math.abs(y-itemY(h))<=37){
            if(x<115){
                if(click){
                    run.target=run.selected=-1;
                    if(h===3&&!run.seeds&&witchHere())doTrade(say);
                    else if(h===3&&!run.seeds)say(seedHelp(h),'wrong');
                    else{run.tool=h+3;say(seedHelp(h));}
                }
                return seedHelp(h);
            }
            if(click)chooseHerb(h,say);
            return HERBS[h]+' · '+['Beruhigt Wespen und hilft bei der Rast.','Vertreibt Giftnebel.','Löst Dornenranken.','Besänftigt Wildschwein und Wächter.'][h];
        }
        if(bubble.visible&&Math.abs(x-583)<170&&Math.abs(y-148)<57){
            if(click)doTrade(say);
            return 'Klicke zum Tauschen: '+request().need.map(i=>HERBS[i]).join(' und ')+'.';
        }
        const r=Math.round((x-1108)/55);
        if(r>=0&&r<3&&Math.abs(y-622)<33){
            if(click)chooseRune(r,say);
            return run.runes[r]?'Rune · Zum Einsetzen in der Torkammer klicken.':'Verborgene Rune · '+AREAS[r+1];
        }
        if(x>1080&&x<1245&&y>148&&y<504){
            const level=4-Math.round((y-187)/69);
            return AREAS[level]+(level>run.open?' · Gesperrt':level===run.area?' · Du bist hier':' · Freigeschaltet');
        }
        return '';
    }
    function update(time:number,near:boolean,info:string){
        health.text='Gesundheit   '+Math.ceil(run.hp)+' / 100';
        hp.value=run.hp;
        heart.scale=.74+(near?.11*Math.sin(time*8):0);
        if(near&&Math.sin(time*8)>.93)hp.flash('#ff6046',.3);
        selection.text=run.selected>=0?HERBS[run.selected]:run.tool<3?toolName(run.tool):HERBS[run.tool-3]+' säen';
        slots.forEach(({slot,tool},i)=>{slot.setFrame(run.tool===i?1:0);if(i===2)tool.setFrame(run.trade?3:2);});
        items.forEach(({seed,herb,count,amount,packet},i)=>{
            seed.setFrame(run.tool===i+3?1:0);
            herb.setFrame(run.selected===i||run.target>=0&&counter(hazard(run.target))===i?1:0);
            count.text=String(run.herbs[i]);amount.text=i===3?String(run.seeds):'';
            packet.alpha=i===3&&!run.seeds?.55:1;
        });
        marks.forEach((m,n)=>{
            m.texture=run.open<n?'padlock':run.area===n?'pin':run.talisman&&run.back===n?'amulet':'glint';
        });
        runeTitle.text='Runen   '+run.runes.filter(Boolean).length+' / 3';
        runes.forEach((r,n)=>r.alpha=run.runes[n]?1:.24);
        const show=run.area===3&&(!run.talisman||run.seeds===0);
        for(const v of [bubble,rhyme,rhyme2,reward,...needs])v.visible=show;
        if(show){
            const q=request();rhyme.text=q.lines[0];rhyme2.text=q.lines[1];reward.text='für '+q.prize;
            needs.forEach((s,i)=>s.setFrame(q.need[i]));
        }
        goal.text=hint();tip.text=info||'Zeige mit der Maus auf einen Gegenstand, um mehr zu erfahren.';
    }
    return {hit,update};
}
