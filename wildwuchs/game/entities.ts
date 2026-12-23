import {paint,local,grad,path,oval,rect,dot,star,leaf,flower,clump,stone,ink,cream,leafInk} from './brush.js';

export function person(witch=false,step=0){
    const cloth=witch?'#8f67b9':'#2ca6a2';
    oval(0,30,23,5,'#2a2a2360');
    for(const i of [-1,1]){
        oval(i*8,26+step*i,7,5,'#8a4925',ink,2.4);
        oval(i*14,12,5,8,cream,ink,2,i*-.45);
        dot(i*17,17,4,'#ffb780',ink);
    }
    path('M-9 4L-15 21Q-4 26 15 21L9 4Z',cloth,ink,2.5);
    rect(-7,10,14,10,3,witch?'#754387':'#208182');
    for(const i of [-1,1])dot(i*6,11,1.8,'#ffd44e');
    oval(0,-5,20,16,witch?'#734433':'#8c4c28',ink,2.5);
    oval(0,-2,16,13,'#ffcb94',ink,2);
    for(const i of [-1,1]){
        dot(i*16,-1,3,'#ffbf90');oval(i*6,-1,2.2,3.3,ink);
        dot(i*6-.6,-2,.75,'#ffffff');oval(i*11,3,3.5,2,'#f28a67');
        if(witch)oval(i*17,3,4,8,'#974d2d',ink,1.5);
    }
    path('M-2 4Q0 7 3 4','',ink,1.4);
    path('M-17 -2 Q-19 -19 11 -16 L17 -3 L7 -10 Q-3 -3 -7 -8Z','#804228');
    const brim=witch?'#63539b':'#fcbf47';
    oval(0,-14,31,9,brim,ink,2.6,-.04);
    if(witch){
        path('M-19 -16 Q-12 -43 10 -39 L23 -30 L9 -30 L17 -14Z',grad(-39,-15,'#ad85db','#584184'));
        star(-4,-24,5);
    }else{
        path('M-19 -15Q-18 -36 2 -35Q19 -35 19 -16Z',grad(-36,-15,'#ffe792','#e99b30'));
        path('M-13 -24Q0 -20 12 -23 M-9 -29Q3 -26 9 -28','','#bf772b',1.25);
        path('M-26 -14Q-20 -9 -6 -9','','#ffe495',2);
    }
    path('M-19 -20 Q0 -15 18 -21 L19 -15 Q0 -10 -19 -15Z',witch?'#f8b745':'#d35331',ink,1.6);
    leaf(15,-17,.45,.6);flower(16,-17,6);
}
export function herb(i:number){
    const greens=['#7eba38','#35cb8c','#9eae83','#548d54'];
    for(let n=-2;n<=2;n++)leaf(n,21,n%2?.87:.74,n*.61,greens[i]);
    if(i===1){
        leaf(-2,11,1.15,-.54,'#5fe9b6');leaf(2,7,.95,.8,'#25ba82');
    }else for(const j of [0,-1,1]){
        const x=j*14,y=j===0?-16:-6;
        path('M0 16 Q'+x+' 6 '+x+' '+y,'',leafInk,2.5);
        if(i===0)flower(x,y,10);
        if(i===2)for(let k=0;k<4;k++)oval(x+(k%2?2:-2),y+9-k*5,5-k*.4,4,['#9263c9','#ad85ed','#c5a2ff','#e4caff'][k],ink,1.3);
        if(i===3)for(let k=0;k<5;k++)flower(x+Math.cos(k*5)*6,y+Math.sin(k*5)*5,5,k%2?'#ff8baf':'#ffc6d9');
    }
}
function face(x:number,y:number,d=5){
    for(const i of [-1,1]){oval(x+i*d,y,2,3,ink);dot(x+i*d-.5,y-1,.8,'#fff');}
}
export function sprites(){
    const icon=(name:string,draw:(i:number)=>void,n=1)=>paint(name,72,72,i=>local(36,36,1,()=>draw(i)),n);
    icon('gardener',i=>person(false,[0,3,0,-3][i]),4);
    icon('witch',()=>local(0,3,.94,()=>person(true)));
    icon('herb',herb,4);
    icon('packet',i=>{
        rect(-21,-27,42,55,4,grad(-25,29,'#ffe6a2','#dea461'),ink,3);
        rect(-22,-29,44,10,2,['#ffe06b','#61d9ac','#caa0ff','#ff9eb2'][i],ink,2.5);
        dot(0,3,18,'#fff5cf','#9d6336',1.5);
        local(0,4,.63,()=>herb(i));
    },4);
    icon('sprout',i=>{
        oval(0,17,15,5,'#49241a77');
        leaf(0,12,.98,-.9,'#a9dc4a');leaf(0,9,.99,.6,'#70c84e');
        path('M0 16V4','',leafInk,3);
        if(i){path('M18 -3Q4 14 18 17Q32 14 18 -3Z','#58dafe',ink,1.5);star(16,10,4);}
    },2);
    icon('butterfly',()=>{
        for(const i of [-1,1]){
            oval(i*12,-6,9,16,'#ff9b67',ink,3,.55*i);dot(i*9,8,8,'#ffce65',ink,2);
            dot(i*14,-11,4,'#fff7c0');
        }
        oval(0,0,3,12,ink);path('M-6 -15L0 -8L6 -15');
    });
    icon('dew',()=>{path('M0 -30Q-40 16 0 25 Q40 16 0 -30Z',grad(-25,23,'#fff684','#ffb110','#ef8131'),ink,3);star(-5,-1,10,'#fff');star(17,-19,8);});
    icon('weed',i=>{clump(-10,22,.95,i%2);clump(11,21,1,i%2);clump(2,13,1.21,i%2);leaf(-6,21,.78,-1.7);leaf(4,21,.85,1.75);},2);
    icon('rock',i=>{stone(0,2,i?1.12:.9);if(i){stone(-20,17,.47);stone(20,18,.48);}},2);
    icon('tile',i=>{
        const earth=i===1, wild=i===2;
        const edge=earth?'#703b2a':wild?'#537937':'#776947';
        rect(-35,-31,70,66,11,earth?'#79442b':wild?'#608a40':'#918464',edge,2);
        rect(-35,-35,70,64,10,grad(-34,28,...(earth?['#bc7c49','#915431']:wild?['#b7d85a','#80b33f']:['#f5e1b6','#c4b995'])),edge,2);
        path('M-31 -18Q-32 -31 -22 -31H18','','#fff4c06b',3);
        for(let j=0;j<13;j++)oval((j*37)%57-28,(j*17)%47-23,1+j%4,1.4,j%3?'#462d1929':'#fff6bb55');
        if(earth)for(const y of [-12,1,14]){oval(0,y,22,3,'#74392060');oval(0,y+3,18,1,'#fecf755e');}
        if(!earth&&!wild){path('M-34 7L-25 5L-20 9L-17 3 M18 -34L17 -28L12 -25','','#867555',1.4);clump(23,28,.32);}
    },3);
    icon('tool',i=>{
        if(i===1){
            oval(10,-6,17,19,'','#233539',9);oval(10,-6,17,19,'','#a9e3eb',4);
            path('M-6 7L-26 -12L-30 -8L-11 20Z','#67bdcb',ink,3);
            oval(-29,-11,7,4,'#c7e4ea',ink,2,-.8);
            rect(-14,-8,34,32,8,grad(-8,24,'#a5eaf7','#2d8ca6'),ink,3);
            oval(3,-7,16,5,'#28576a',ink,2);flower(3,10,7);
            return;
        }
        local(0,0,1,()=>{
            rect(-4,-25,8,57,3,'#d7893c',ink,3);
            if(i===0)path('M-30 -7Q-12 -27 25 -17L26 0L10 3L8 -10Q-9 -14 -30 -7Z',grad(-22,0,'#ffffe9','#79969b'),ink,3);
            else{
                rect(-10,-31,20,12,4,'#f5bb60',ink,3);
                path('M-15 5H15Q19 27 0 32Q-20 26 -15 5Z',grad(4,30,'#ffffe1',i===3?'#ffa315':'#889da3'),ink,3);
                path('M0 5V21','','#fffde1',3);
            }
        },i===0?-.64:.66);
    },4);
    icon('bench',()=>{
        for(const x of [-21,15])rect(x,-15,7,36,2,'#a59578');
        for(const y of [-19,-7,6])rect(-30,y,60,11,3,'#d68a43',ink,2.5);
        clump(-22,22,.46);flower(-17,11,5);
    });
    icon('arrow',()=>{rect(-5,-9,10,39,2,'#bb7432');path('M-27 -17H6V-27L32 -5L6 17V8H-27Z',grad(-17,11,'#ffdb7b','#c37c35'),ink,3);path('M-17 -5H16M8 -12L16 -5L8 2','','#fffcd7',5);});
    icon('padlock',()=>{rect(-14,-24,28,40,13,'','#492d20',12);rect(-14,-24,28,40,13,'','#e9d295',5);rect(-23,-6,46,34,7,'#ca783b',ink,4);dot(0,8,6,ink);path('M0 8V17','',ink,6);});
    icon('heart',()=>{path('M0 28C-63 -15 -19 -41 0 -17C19 -41 63 -15 0 28Z',grad(-25,20,'#ff9883','#eb4548','#bf2636'),ink,4);oval(-15,-15,7,4,'#fff6db','',0,-.55);});
    icon('rune',i=>{
        rect(-25,-26,50,53,10,grad(-24,28,'#657978','#25423e'),ink,3);
        rect(-21,-22,42,43,9,'','#f9d689',2);
        path(['M0 -15L13 0L0 15L-13 0Z','M-12 -10V4L0 13L12 4V-10M0 -13V12','M-13 10L0 -13L13 10ZM0 2V15'][i],'',['#ffe660','#7bfbe4','#ffadd7'][i],5);
    },3);
    icon('amulet',()=>{dot(0,0,24,'#f09924',ink,3);dot(0,0,19,'#fff493','#b76023',2);path('M0 -15L11 0L0 15L-11 0Z','#38c3aa','#694b2f',2);star(-4,-6,5,'#fff');star(19,-17,10);});
    icon('danger',i=>{
        if(i===0)for(const [x,y] of [[0,-15],[-16,9],[15,11]]){
            for(const sign of [-1,1])oval(x+sign*7,y-8,6,10,'#dbfaff',ink,1.6,sign*.7);
            oval(x,y+3,14,11,'#ffba19',ink,2.5);
            path('M'+(x-8)+' '+(y-5)+'q-4 7 0 16','',ink,4);face(x+4,y+2,4);
        }
        if(i===1){
            for(const [x,y,r] of [[-16,9,15],[17,7,14],[1,-10,20],[0,10,17]])dot(x,y,r,grad(y-r,y+r,'#f8d7ff','#b17ade'),'#613965',2);
            face(0,4,8);path('M-8 -9Q8 -19 10 -9Q10 -2 4 -6','','#fff4ff',3);
        }
        if(i===2){
            for(const a of [-.7,.7]){
                oval(0,0,26,13,'',ink,12,a);oval(0,0,26,13,'','#498045',7,a);
            }
            for(let k=0;k<8;k++)local(0,0,1,()=>path('M-5 -19L2 -33L6 -17Z','#ff795f'),k*.785);
            leaf(-4,7,.68,-.54);leaf(4,7,.66,.72);
        }
        if(i===3){
            for(const x of [-16,14])rect(x,10,10,14,4,'#4e382f');
            oval(5,0,25,20,'#894d32',ink,3);dot(-11,-1,19,'#b16a3c',ink,2.6);
            path('M-27 -11L-26 -26L-13 -16 M-3 -17L11 -26L6 -6','#85452e',ink,2.5);
            face(-14,-3,8);oval(-16,9,13,8,'#ffad96',ink);dot(-21,9,2,ink);dot(-13,9,2,ink);
            path('M-7 12Q3 14 3 3L-7 8Z',cream);
        }
        if(i===4){
            for(const x of [-25,14])rect(x,-7,13,28,5,'#779797',ink,3);
            rect(-19,-20,38,44,10,'#547771',ink,3);
            rect(-21,-5,42,13,6,'#31343b');dot(-9,1,4,'#ffb344');dot(9,1,4,'#ffb344');
            path('M-17 -12L-23 -29L-8 -21L0 -32L9 -21L23 -29L16 -12Z','#ffd056');
            star(0,15,6);
        }
    },5);
}

