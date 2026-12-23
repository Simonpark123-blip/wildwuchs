import { game } from './engine.js';

export const AREAS = ['Wiese', 'Ruinenhof', 'Klippenpfad', 'Hexenwald', 'Torkammer'];
export const HERBS = ['Kamille','Minze','Salbei','Baldrian'];
export const DANGERS = ['Wespenschwarm','Giftnebel','Dornenranke','Wildschwein','Wächter'];
export const TOOLS = ['Hacke','Gießkanne','Spaten'];
export const SIZE=72, COLS=11, ROWS=7, X=280, Y=142;
export const TUNE={watered:2.5,dry:38,speed:4.6,rest:32,dewInterval:24,range:1.15,damage:[3,5,4,6,9],seeds:6};
export const xAt=(i:number)=>X+i%COLS*SIZE;
export const yAt=(i:number)=>Y+Math.floor(i/COLS)*SIZE;
export const cell=(i:number)=>({x:i%COLS+.5,y:Math.floor(i/COLS)+.5});
export const indexAt=(x:number,y:number)=>Math.floor(y)*COLS+Math.floor(x);
export const dist=(i:number,j:number)=>Math.hypot(cell(i).x-cell(j).x,cell(i).y-cell(j).y);

// s/e = edges, . = flagstone, w/r = hidden path, u/f = garden,
// R/H = buried rune, 0..4 = hazards, B = bench, C/W = cottage/witch.
export const MAPS=[
 ['   t    t  ','  uuu    t ','  uuu  ...w','s..w..0.  e','  . uuu  u ','  ..B uuu  ',' t       t '],
 [' t  a   c  ','  c   f R  ','   ..r..2.e',' uu.  c uu ','s.r.  f uu ','   uc   c  ',' t    t    '],
 ['~~~  t  ~~~','~~  .r.  ~~','~  w. .  ~~','  .r  1r..e','s..~  ~  ~~','  :~ R ~~~~','~~ ~~~~~~~~'],
 ['ttt   t ttt',' C      tt ',' W u: t  H ','s...r.3.b.e',' t . u  f  ',' t ..u  tt ','tt  t  t tt'],
 ['t c  a   ct','  f   c    ',' ur..b..   ','s..   c..e ','  c u   f  ',' t  c   c t','tt   t    t'],
].map(a=>a.join(''));
export const GUARDS=[3*11+4,2*11+5,1*11+5,3*11+5,2*11+4];
export const REQUESTS=[
 {need:[0,2],prize:'Goldspaten',lines:['Weiß und lila, zart und fein,','lösen selbst den schwersten Stein.']},
 {need:[1,0],prize:'Baldriansamen',lines:['Minzengrün und Sonnenschein','tausch ich dir für Samen ein.']},
 {need:[2,1],prize:'Runenbild',lines:['Salbei, Minze, Blatt an Blatt,','zeigen dir den Weg zum Schatz.']},
];
export type Crop={herb:number,growth:number,wet:boolean};
export const garden=()=>({area:0,open:0,tiles:MAPS.map(m=>[...m]),beds:MAPS.map(():Record<number,Crop>=>({})),
    pos:MAPS[0].indexOf('s')+1,hp:100,used:0,herbs:[0,0,0,0],seeds:0,runes:[false,false,false],
    trade:0,placed:0,talisman:false,won:false,back:4,dew:-1,elapsed:0,rested:false,
    tool:0,target:-1,selected:-1,infinite:false,invincible:false,fast:false});
export type Garden=ReturnType<typeof garden>;
export const run=garden();
export const tiles=()=>run.tiles[run.area];
export const beds=()=>run.beds[run.area];
export const hazard=(i:number)=>/^[0-4]$/.test(tiles()[i])?Number(tiles()[i]):-1;
export const passable=(t:string)=>['.','s','e'].includes(t)||(run.invincible&&/^[0-4]$/.test(t));
export const route=(from:number,to:number)=>{
    if(from===to)return [cell(to)];
    return game.nav.grid2d({cols:COLS,rows:ROWS,cell:1,walkable:tiles().map(passable),radius:.28}).path(cell(from),cell(to));
};
export function save(){
    game.save.write('garden3',{...run,selected:-1,target:-1,fast:false,infinite:false,invincible:false});
}
export function enterArea(n:number,back=false){
    run.area=n;
    run.pos=tiles().indexOf(back?'e':'s')+(back?(n===0?-COLS:-1):1);
    if(!passable(tiles()[run.pos]))run.pos=tiles().indexOf(back?'e':'s');
    run.dew=run.target=run.selected=-1;
    run.tool=0;
    run.elapsed=0;
    save();
    game.scenes.go('play');
}
export function retry(){
    run.hp=100;
    enterArea(run.area,run.talisman);
}
export function unlock(){
    const n=run.area;
    if(n>=4 || run.open>n || !route(tiles().indexOf('s'),tiles().indexOf('e')).length)return;
    run.open=n+1;
    game.sound.play('unlock');
    save();
}
export function takeTreasure(){
    run.talisman=true;
    run.back=4;
    GUARDS.forEach((g,n)=>{run.tiles[n][g]='4';});
    run.pos=tiles().indexOf('e')-1;
    game.sound.play('treasure');
    save();
}
export function finish(){
    run.won=true;
    save();
    game.scenes.go('win');
}
export function dropDew(){
    const spots=tiles().map((t,i)=>({t,i})).filter(({t,i})=>i!==run.pos && ['.',':','u'].includes(t)&& !beds()[i]);
    const near=spots.filter(p=>Object.keys(beds()).some(b=>dist(p.i,+b)<2.5));
    if(spots.length)run.dew=game.rng.pick(near.length?near:spots).i;
}
export function trade(){
    const request=REQUESTS[run.trade===3?1:run.trade];
    if(!request.need.every(i=>run.herbs[i]>0))return false;
    request.need.forEach(i=>{run.herbs[i]--;run.used++;});
    if(request.prize==='Baldriansamen')run.seeds+=TUNE.seeds;
    run.trade=Math.min(3,run.trade+1);
    save();
    return true;
}
export function clearArea(n:number){
    run.tiles[n]=run.tiles[n].map(t=>('wrb01234'.includes(t)?'.':t==='H'||t==='R'?':':t));
    if(n>0&&n<4)run.runes[n-1]=true;
    if(n===3){run.trade=3;run.seeds=TUNE.seeds-1;}
    if(n===4)run.placed=3;
}
