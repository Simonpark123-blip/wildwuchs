import {game} from './engine.js';

type Paint=string|CanvasGradient;
export const ink='#393330',leafInk='#294939',cream='#fff1bc';
export let c:CanvasRenderingContext2D;
export function paint(name:string,w:number,h:number,draw:(i:number)=>void,frames=1){
    game.paint(name,w,h,(ctx,i)=>{
        c=ctx as CanvasRenderingContext2D;
        c.lineCap=c.lineJoin='round';
        draw(i);
    },{frames});
}
export function local(x:number,y:number,scale:number,draw:()=>void,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);draw();c.restore();
}
export function grad(y:number,end:number,...colors:string[]){
    const g=c.createLinearGradient(0,y,0,end);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
export function shape(p:Path2D,fill:Paint,edge=ink,width=2){
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(edge&&width){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p);}
}
export function path(d:string,fill:Paint='',edge=ink,width=2){shape(new Path2D(d),fill,edge,width);}
export function oval(x:number,y:number,w:number,h:number,fill:Paint,edge='',line=2,angle=0){
    const p=new Path2D();p.ellipse(x,y,w,h,angle,0,Math.PI*2);shape(p,fill,edge,line);
}
export function rect(x:number,y:number,w:number,h:number,r:number,fill:Paint,edge=ink,line=2){
    const p=new Path2D();p.roundRect(x,y,w,h,r);shape(p,fill,edge,line);
}
export function dot(x:number,y:number,r:number,f:Paint,e='',width=2){oval(x,y,r,r,f,e,width);}
export function star(x:number,y:number,r:number,f=cream){
    local(x,y,r/10,()=>path('M0 -12 Q2 -2 9 0 Q2 2 0 12 Q-2 2 -9 0 Q-2 -2 0 -12',f,''));
}
export function leaf(x:number,y:number,s:number,a:number,f='#78ae3d'){
    local(x,y,s,()=>{
        path('M0 0 Q-15 -13 1 -31 Q16 -9 0 0Z',f,leafInk,1.8);
        path('M0 -2 Q-6 -13 1 -28 Q-1 -13 0 -2','#fffaa659','');
        path('M0 1 L0 -19 M0 -10 L5 -15','',leafInk,1.2);
    },a);
}
export function flower(x:number,y:number,r:number,color='#fffef0'){
    for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        oval(x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58,r*.52,r*.33,color,'#6e532d',r*.098,a);
    }
    dot(x,y,r*.4,'#ffb925','#804326',r*.12);dot(x-1,y-1,r*.18,'#ffec76');
}
export function clump(x:number,y:number,s:number,variant=0){
    const greens=['#7ca832','#b4d441','#599534','#46985b','#89c858','#47785a'];
    local(x,y,s,()=>{
        for(let i=-2;i<=2;i++)leaf(i*2,0,.7+(2-Math.abs(i))*.18,i*.56,greens[(i+2)%3+variant*3]);
    });
}
export function bush(x:number,y:number,s:number,dark=false){
    local(x,y,s,()=>{
        const spots=[[-24,0,15],[-9,-10,21],[14,-7,18],[26,5,14],[0,6,21]];
        for(const [a,b,r] of spots)dot(a,b,r+2,leafInk);
        for(const [a,b,r] of spots)dot(a,b,r,grad(b-r,b+r,dark?'#579555':'#b5d348',dark?'#18584b':'#438547'));
        for(let i=0;i<20;i++)oval(31*Math.cos(i*25),Math.sin(i*12)*13-5,4,2,i%2?'#fff79349':'#0e51383d','',0,i);
    });
}
export function plank(w:number,h:number,paper=false){
    rect(3,8,w-6,h-10,16,'#41291177','');
    rect(3,3,w-6,h-10,14,grad(0,h,paper?'#fff4c9':'#efb663',paper?'#da9f58':'#98502b'),'#412922',4);
    rect(9,9,w-18,h-23,10,grad(0,h,...(paper?['#ffeab1','#fff6cf','#f4ce81']:['#ac6035','#834327','#673721'])),'#67381e',2.4);
    if(!paper){
        for(let i=1;i<h/5;i++){
            const y=9+i*5;if(y>h-15)break;
            const x=12+((i*67)%(w-44));
            oval(x,y,Math.min(x-11,w-x-12,9+i%7*5),i%4===0?1:.6,i%2?'#ffcd8028':'#40150742');
        }
    }
    for(const x of [15,w-15])for(const y of [15,h-20]){
        dot(x,y,3.8,'#ce8539','#693516',1.5);dot(x-1,y-1,1.8,'#ffda7c');
    }
}
export function stone(x:number,y:number,s:number){
    local(x,y,s,()=>{
        path('M-28 15 L-22 -7 L-9 -21 L12 -24 L25 -10 L30 14 L18 22 L-15 22Z',grad(-20,21,'#eee0bc','#9c9885','#68665c'),ink,2.6);
        path('M-22 -6 L-9 -20 L11 -22 L20 -10 L0 -4 L-5 9','#d5d0b4','');
        path('M-3 -4 L8 -9 L8 -3 L14 1 M-17 19 L-13 9 L-6 7','',ink,1.5);
        path('M-20 -7 Q-23 -17 -14 -18 Q-8 -31 5 -25 Q17 -27 20 -15 Q17 -7 12 -11 Q9 0 3 -8 Q-1 -15 -10 -10 Q-20 -1 -20 -7Z','#8eb541',leafInk,1.6);
        oval(-6,-19,8,3,'#c7df63');dot(9,-17,2,'#d9e451');
    });
}
export function pillar(x:number,y:number,s:number){
    local(x,y,s,()=>{
        rect(-21,-10,42,19,4,'#a89f7c');
        rect(-17,-62,34,60,4,grad(-62,0,'#fff5ce','#c2b995'));
        rect(6,-60,10,57,3,'#978d72','');
        path('M-10 -59V-11 M-2 -57V-16 M12 -39L3 -30L9 -28L2 -20','','#766e59',1.4);
        rect(-22,-67,44,12,4,'#e1d4ae');
        bush(-13,-61,.38);clump(18,9,.56);
    });
}
export function arch(x:number,y:number,s:number,vault=false){
    local(x,y,s,()=>{
        if(vault)path('M-33 0V-40 A33 33 0 0 1 33 -40 V0Z',grad(-58,0,'#182a36','#4a6259'));
        pillar(-37,0,.84);pillar(37,0,.84);
        for(let i=-3;i<=3;i++)local(0,-45,1,()=>{
            path('M-9 -47 L9 -47 L6 -27 L-6 -27Z',i===0?'#fec85e':'#d7cba3',ink,1.8);
            path('M-6 -44H6','','#fff0c3',2);
        },i*.42);
        bush(-29,-73,.43);leaf(-15,-75,.58,.48);leaf(-18,-72,.6,1.2);
        clump(40,5,.59);
    });
}
export function cottage(x:number,y:number,s:number){
    local(x,y,s,()=>{
        rect(-36,-50,72,54,6,'#ebc080',ink,3);
        rect(16,-94,13,39,3,'#b3815e');
        path('M-48 -40 Q-20 -66 -4 -97 Q8 -69 51 -43 L42 -31 Q23 -34 -3 -59 Q-32 -29 -46 -31Z','#744434',ink,3);
        path('M-51 -41 Q-24 -64 -7 -103 Q11 -69 53 -45 Q41 -33 28 -45 Q14 -41 -5 -63 Q-22 -40 -37 -40Z',grad(-104,-35,'#c8d941','#478343'));
        oval(-16,-23,10,12,'#ffe175',ink,3);path('M-26 -23H-6 M-16 -35V-11');
        rect(3,-30,23,34,9,'#734330',ink,3);dot(9,-10,2,'#ffd651');
        clump(-30,4,.65);clump(35,6,.45);
    });
}

