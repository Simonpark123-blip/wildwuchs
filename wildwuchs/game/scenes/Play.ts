import {game} from '../engine.js';
import {listen,tapped} from '../input.js';
import {TUNE,SIZE,COLS,ROWS,X,Y,xAt,yAt,run,tiles,beds,route,hazard,save,dropDew,cell,indexAt} from '../levels.js';
import {act,chooseHerb,counter,tileTip,burst,here} from '../actions.js';
import {picture,fadeIn} from '../interface.js';
import {hud} from '../hud.js';

let stopListening=()=>{};
const TIP_TIME=1.65;
const isRipe=(i:number)=>beds()[i]?.growth===1;
function world(){
    game.background.picture('island-'+run.area,'cover');
    const parts=tiles().map((_,i)=>{
        const x=xAt(i),y=yAt(i);
        const base=picture('tile',x,y,72,0,'feld-'+i);
        const top=picture('weed',x,y,69,0,'objekt-'+i,2);
        const tag=picture('glint',x+26,y-25,40,0,'hinweis-'+i,5);
        const badge=picture('pin',x+26,y-29,36,0,'hilfe-'+i,4);
        let last='';
        return (time:number)=>{
            const t=tiles()[i],d=hazard(i),b=beds()[i];
            const key=[t,!!b,b?.wet,b?.growth===1,run.placed,run.talisman,run.dew===i].join('/');
            const flying=d>=0||t==='s'||t==='e'||run.dew===i;
            if(key!==last){
                base.visible='se.01234wrb:ufRH'.includes(t)&&!(t==='s'&&run.area===0||t==='e'&&run.area===4);
                base.setFrame(t===':'?1:'ufRH'.includes(t)?2:0);
                tag.visible=false;top.visible=true;badge.visible=d>=0;
                const set=(name:string,frame=0)=>{top.setTexture(name,frame);};
                if(run.dew===i)set('dew');
                else if(t==='w'||t==='u')set('weed',i%2);
                else if('rfbHR'.includes(t))set('rock','bH'.includes(t)?1:0);
                else if(b)set(isRipe(i)?'herb':'sprout',isRipe(i)?b.herb:Number(b.wet));
                else if(d>=0)set('danger',d);
                else if(t==='W')set('witch');
                else if(t==='B')set('bench');
                else if(t==='s'&&run.area>0)set('arrow');
                else if(t==='e'&&run.area<4)set('arrow');
                else if(t==='e'&&run.placed===3&&!run.talisman)set('amulet');
                else if(t==='e'&&!run.talisman)set('padlock');
                else top.visible=false;
                if(d>=0||isRipe(i)||'RH'.includes(t)||b?.wet){
                    tag.visible=true;
                    if(d>=0){tag.setTexture('herb',counter(d));tag.scale=.9;}
                    else if(isRipe(i)){tag.setTexture('butterfly',0);tag.scale=.95;}
                    else {tag.setTexture('glint',0);tag.scale=.68;}
                }
                if(last&&b)game.tween.from(top,{sy:.25},{duration:.38,ease:'easeOutBack'});
                last=key;
            }
            const drift=d===1?Math.sin(time*1.35)*24:d===3?Math.sin(time)*10:0;
            top.x=x+drift;top.y=y-4+(flying?3*Math.sin(time*3+i):0);
            top.sx=t==='s'?-.94:.94;
            top.rot=isRipe(i)?.09*Math.sin(time*2+i):d===0?.12*Math.sin(time*7):0;
            tag.x=top.x+25;tag.y=y-30+Math.sin(time*3+i)*3;badge.x=tag.x;badge.y=tag.y;
            if(isRipe(i))tag.sx=.7+.29*Math.sin(time*12);
            if(b?.wet&&!isRipe(i))tag.tint='#82eaff';
            else tag.tint='#ffffff';
            if((t==='e'&&run.area<4&&run.open>run.area)||(t==='s'&&here()))top.y+=Math.sin(time*4)*4;
        };
    });
    const target=picture('focus',0,0,78,0,'ziel',1);
    const hover=picture('focus',0,0,78,0,'zeiger',1);
    const dewLights=Array.from({length:10},(_,i)=>picture('glint',game.rng.int(236,1040),game.rng.int(108,602),game.rng.int(8,16),0,'pollen-'+i,3));
    return (time:number,over:number)=>{
        parts.forEach(update=>update(time));
        const first=run.area===0&&!run.talisman&&tiles().includes('0');
        const suggested=run.target>=0?run.target:first?(run.herbs[0]?tiles().indexOf('0'):
            +(Object.keys(beds()).find(i=>beds()[+i].herb===0)??(tiles().includes(':')?tiles().indexOf(':'):24))):-1;
        target.visible=suggested>=0;
        target.x=xAt(suggested);target.y=yAt(suggested);target.alpha=.72+Math.sin(time*4)*.26;
        hover.visible=over>=0&&!!tileTip(over)&&tiles()[over]!=='~';
        hover.x=xAt(over);hover.y=yAt(over);hover.alpha=.81;
        dewLights.forEach((s,i)=>{s.alpha=.38+.38*Math.sin(time*1.7+i);s.y-=.14;if(s.y<92)s.y=605;});
    };
}
export const Play={name:'play',enter(){
    stopListening=listen();
    const updateWorld=world();
    const player=picture('gardener',xAt(run.pos),yAt(run.pos)-9,78,0,'gaertner',8);
    let elapsed=0,notice='',expires=0,faint=false,autoSave=0;
    let points:{x:number,y:number}[]=[];
    let at=cell(run.pos);
    let arrival=()=>{};
    function say(text:string,sound='pick',i=-1){
        notice=text;expires=elapsed+TIP_TIME;
        game.sound.play(sound);
        if(i>=0)burst(i);
    }
    function walk(dest:number,done:()=>void){
        const path=route(run.pos,dest);
        if(!path.length){say('Der Weg ist noch versperrt.','wrong');return;}
        points=[cell(run.pos),...path];arrival=done;
        game.sound.play('pick');
    }
    const panel=hud(say);
    const locate=(x:number,y:number,click:boolean)=>{
        const info=panel.hit(x,y,click);
        if(info)return {i:-1,info};
        let col=Math.round((x-X)/SIZE),row=Math.round((y-Y)/SIZE);
        if(col<0||col>=COLS||row<0||row>=ROWS)return {i:-1,info:''};
        let i=row*COLS+col;
        const fog=tiles().indexOf('1');
        if(fog>=0&&Math.abs(x-xAt(fog)-24*Math.sin(elapsed*1.35))<32&&Math.abs(y-yAt(fog))<35)i=fog;
        if(run.area===4&&Math.abs(x-928)<65&&y>250&&y<347)i=tiles().indexOf('e');
        if(run.area===0&&Math.abs(x-280)<47&&y>256&&y<356)i=tiles().indexOf('s');
        if(click)act(i,say,walk);
        return {i,info:tileTip(i)};
    };
    fadeIn();
    game.step('play',dt=>{
        if(faint)return;
        if(game.input.keyPressed('Escape')||game.input.keyPressed('KeyP')){game.scenes.push('pause');return;}
        elapsed+=dt;run.elapsed+=dt;autoSave+=dt;
        if(run.hp<=0){
            faint=true;
            game.tween.to(player,{rot:1.55,y:player.y+22,alpha:.4},{duration:.65,onComplete:()=>game.scenes.go('lose')});
            return;
        }
        const tap=tapped();
        if(tap)locate(tap.x,tap.y,true);
        for(let h=0;h<4;h++)if(game.input.keyPressed('Digit'+(h+1)))chooseHerb(h,say);
        if(points.length){
            const q=points[0],dx=q.x-at.x,dy=q.y-at.y,len=Math.hypot(dx,dy),step=TUNE.speed*dt;
            if(len<=step){at=q;points.shift();}
            else{at.x+=dx*step/len;at.y+=dy*step/len;}
            run.pos=indexAt(at.x,at.y);
            player.x=X+(at.x-.5)*SIZE;player.y=Y+(at.y-.5)*SIZE-9-Math.abs(Math.sin(elapsed*16))*4;
            player.setFrame(Math.floor(elapsed*10)%4);
            if(!points.length){player.setFrame(0);arrival();return;}
        }else player.y=yAt(run.pos)-9+Math.sin(elapsed*2)*1.5;
        let near=false;
        if(!run.invincible)tiles().forEach((_,i)=>{
            const d=hazard(i);if(d<0)return;
            const p=cell(i);
            if(Math.hypot(at.x-p.x,at.y-p.y)<=TUNE.range){
                near=true;if(!run.infinite)run.hp=Math.max(0,run.hp-dt*TUNE.damage[d]);
            }
        });
        for(const [id,b] of Object.entries(beds())){
            if(b.growth===1)continue;
            b.growth=run.fast?1:Math.min(1,b.growth+dt/(b.wet?TUNE.watered:TUNE.dry));
            if(b.growth===1){game.sound.play('ripe');burst(Number(id));save();}
        }
        run.beds.forEach((plots,n)=>{
            if(n!==run.area)for(const b of Object.values(plots))b.growth=run.fast?1:Math.min(1,b.growth+dt/(b.wet?TUNE.watered:TUNE.dry));
        });
        if(run.elapsed>=TUNE.dewInterval){run.elapsed=0;dropDew();}
        if(autoSave>2){save();autoSave=0;}
        const p=game.input.pointer;
        const focus=p?locate(p.x,p.y,false):{i:-1,info:''};
        updateWorld(elapsed,focus.i);
        panel.update(elapsed,near,elapsed<expires?notice:near?'Achtung! Geh auf einen sicheren Wegstein oder wähle das passende Kraut.':focus.info);
    });
},exit(){stopListening();}};
