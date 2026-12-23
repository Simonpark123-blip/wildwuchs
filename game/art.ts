import {paint,c,local,grad,path,oval,rect,dot,star,leaf,flower,clump,stone,bush,arch,pillar,cottage,plank,ink,cream} from './brush.js';
import {sprites,person,herb} from './entities.js';
import {MAPS,xAt,yAt} from './levels.js';

function random(seed:number){
    let value=seed;
    return ()=>{value=(value*16807)%2147483647;return value/2147483647;};
}
function sea(start:number){
    rect(0,start,1280,720,0,grad(start,720,'#61d6d5','#30acc7','#167ca9'),'');
    const rnd=random(940);
    for(let i=0;i<450;i++){
        const x=rnd()*1280,y=start+rnd()*(720-start);
        oval(x,y,3+rnd()*27,1+rnd()*2,i%3?'#edfff348':'#04529724');
        if(i%18===0)star(x,y,3+rnd()*6,'#edffff');
    }
}
function turf(x:number,y:number,r:number){
    path('M'+x+' '+y+'q-6 -8 -9 -6l8 9q-3 -17 2 -12l1 11q5 -11 8 -8l-7 9Z',r>.5?'#5c8c3866':'#f3ed8577','');
}
function island(n:number){
    sea(0);
    const rnd=random(882+n),forest=n>2;
    const edge=n===2?
        'M207 395L283 345L331 174L422 162L473 77L751 82L793 177L834 247L1035 268L1064 385L940 450L795 423L700 363L691 557L578 567L572 447L465 474L439 599L261 597L199 529Z':
        'M199 254 Q178 126 316 98 Q370 48 495 67 Q598 46 709 76 Q887 34 983 109 Q1080 127 1068 278 Q1116 436 1052 522 Q1033 649 874 634 Q799 680 633 640 Q525 678 378 637 Q191 642 212 495 Q164 401 199 254Z';
    local(0,20,1,()=>{path(edge,'#126483','#e1ffed8a',23);path(edge,'#9b7955','#443f37',5);});
    local(0,10,1,()=>path(edge,'#d3a771','#695438',2));
    path(edge,grad(50,650,...(forest?['#378451','#92bd4d','#418853']:['#86c34b','#d3db67','#87be43'])),'#426036',4);
    c.save();c.clip(new Path2D(edge));
    for(let i=0;i<730;i++){
        const x=175+rnd()*930,y=48+rnd()*620;
        oval(x,y,5+22*rnd(),2+8*rnd(),i%2?'#38622e0e':'#fffa8a20');
        if(i%4===0)turf(x,y,rnd());
        if(i%13===0){clump(x,y,.38);flower(x+3,y-8,4+rnd()*3,i%2?cream:'#ffad72');}
    }
    c.restore();
    if(n===2){
        for(const [x,y] of [[325,310],[447,565],[656,552],[784,213],[865,254],[900,434]])stone(x,y,.76);
    }
    for(let j=0;j<20;j++){
        const x=240+j*42;
        if(n===2&&(x<480||x>740))continue;
        if(forest||j%3===0)bush(x,96+rnd()*19,.7+rnd()*.7,forest);
        if(n!==2&&j%3!==0){bush(x,598+rnd()*20,.7+rnd()*.55,forest);flower(x+10,600,8);}
    }
    [...MAPS[n]].forEach((t,i)=>{
        const x=xAt(i),y=yAt(i);
        if(t==='t'){bush(x,y+3,1.08,forest);bush(x-12,y-19,.76);clump(x+21,y+25,.7);flower(x+16,y+11,8);}
        if(t==='a')arch(x,y+30,.96);
        if(t==='c')pillar(x,y+23,.91);
        if(t==='C')cottage(x,y+20,1.12);
        if(t===' '&&rnd()<.41&&(n!==2||c.isPointInPath(new Path2D(edge),x*2,y*2))){clump(x,y+15,.57);flower(x,y,7);flower(x+12,y+6,5,'#ffbfa4');}
    });
    if(n===0)arch(280,354,1.04);
    if(n===4)arch(928,359,1.25,true);
    if(n===1){pillar(240,263,1.2);pillar(1028,494,1.2);}
}
function cover(){
    const rnd=random(464);
    rect(0,0,1280,720,0,grad(0,430,'#2ba5c1','#91e0dc','#fff2c0'),'');
    const glow=c.createRadialGradient(633,300,25,633,300,460);
    glow.addColorStop(0,'#fff7b4');glow.addColorStop(1,'#ffee9500');rect(0,0,1280,720,0,glow,'');
    for(let i=0;i<12;i++){
        const x=rnd()*1280,y=40+rnd()*310;
        for(let j=0;j<6;j++)oval(x+j*35,y,48,8+rnd()*33,'#fffce591');
    }
    for(let j=0;j<2;j++)for(let i=0;i<20;i++)oval(i*75,430,90,35+rnd()*110,j?'#62b39b':'#86ccb5');
    sea(394);
    path('M0 350Q202 330 383 431L424 481Q233 503 105 473L0 501Z','#b09563','#286f5c',5);
    oval(162,426,248,43,'#a2c950','#346c45',4);
    for(let i=0;i<9;i++)bush(i*42,403+rnd()*40,1.4);
    cottage(237,435,1.88);
    path('M1280 363L963 377L803 450L858 486L1125 510L1280 493Z','#b39161','#345d4a',4);
    oval(1095,437,292,52,'#98c84c','#426b38',4);
    for(let i=0;i<9;i++)bush(926+i*43,395+rnd()*43,1.32);
    arch(1003,432,2.38);pillar(871,441,1.35);
    path('M0 474 Q229 513 400 616 Q573 684 835 583 Q1046 492 1280 485V720H0Z',grad(470,720,'#9ed53e','#488a41','#165342'),'#325c37',4);
    for(const dir of [1,-1]){
        c.save();if(dir<0){c.translate(1280,0);c.scale(-1,1);}
        path('M-16 560Q122 462 67 259Q190 157 281 -15H230Q179 104 55 146L70 -10H-20Z','#784128',ink,6);
        path('M18 484Q84 319 24 245Q68 176 174 103','','#a66334',12);
        for(let i=0;i<14;i++){
            bush(12+i*32,16-i*7+rnd()*63,2.3,i%3===0);
            bush(14+rnd()*55,i*32,1.44,true);
        }
        for(let i=0;i<8;i++){leaf(109+i*29,42,1.45,2.5+rnd());flower(111+i*31,60+rnd()*30,10,i%2?cream:'#ffa668');}
        for(let i=0;i<9;i++)bush(i*54,526+i*19,2.03,i%3===0);
        c.restore();
    }
    local(939,526,3.8,()=>person());
    stone(633,715,2.15);
    for(let i=0;i<45;i++){
        const x=i*31,y=667+Math.sin(i*.22)*40+rnd()*50;
        clump(x,y,1+rnd()*2,i%2);
        if(i%2===0)local(x,y-48,1+rnd()*.9,()=>herb(i%3));
        if(i%3===0)flower(x+15,y-20,14+rnd()*14,i%2?'#ff8b7b':cream);
    }
    for(let i=0;i<15;i++)bush(i*93,744,2,true);
}
export function paintArt(){
    sprites();
    MAPS.forEach((_,n)=>paint('island-'+n,1280,720,()=>island(n)));
    paint('cover',1280,720,cover);
    for(const [name,w,h,paper] of [
        ['bag',212,610,false],['map',200,460,true],['tip',790,80,true],['health',383,66,false],
        ['bubble',346,121,true],['runes',198,112,false],['result',552,328,true],['sign',720,164,false],
    ] as const)paint(name,w,h,()=>plank(w,h,paper));
    paint('slot',58,58,i=>{
        rect(2,2,54,54,10,i?'#c5ed76':'#60331f',i?'#fbff94':'#f4ba65',i?4:1.6);
        rect(6,6,46,46,8,i?'#88c957':'#784329',i?'#53833a':'#482617',2);
    },2);
    paint('focus',78,78,()=>{rect(4,4,70,70,12,'#ffffb72b','#fff5a2',4);star(67,9,10);});
    paint('glint',32,32,()=>star(16,16,13,'#fff6b8'));
    paint('chart',162,362,()=>{
        rect(2,2,158,358,16,grad(0,362,'#a2dcd4','#77c6cc'),'#8a6c45',2);
        for(let i=0;i<32;i++)oval(i*43%129+14,i*121%342+9,8,1,'#fffbd9a8');
        for(let i=0;i<5;i++){
            const x=i%2?107:55,y=42+69*i;
            oval(x,y,44,31,'#ebd286','#fdf0be',4);
            bush(x,y,.9,i===0);if(i===0||i===3)pillar(x,y+7,.48);
        }
        c.setLineDash([4,7]);path('M55 42L107 111L55 180L107 249L55 318','','#71452c',4);
    });
    paint('pin',56,56,()=>{dot(28,28,25,'#ffc038','#663823',3);dot(28,28,20,'#fff7ce');});
    paint('flourish',208,116,()=>{
        for(let i=0;i<6;i++)leaf(110,79,1.6+i%3*.45,i*.6-1.6,i%2?'#79aa37':'#a7d343');
        flower(91,62,24);flower(128,75,18,'#ff9974');flower(151,57,14);
    });
    paint('veil',1280,720,()=>rect(0,0,1280,720,0,'#133b35a9',''));
}
