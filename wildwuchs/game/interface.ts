import {game} from './engine.js';
export const INK='#4b2c21', CREAM='#fff3cc';
export function label(text:string,x:number,y:number,size:number,color=CREAM,outline=true){
    return game.text(text,x,y,{size,font:'Lilita One',color,stroke:outline?{width:size*.055,color:'#462719'}:undefined,
        shadow:outline?{color:'#341e20',x:0,y:Math.max(2,size*.065)}:undefined});
}
export function picture(texture:string,x:number,y:number,width:number,frame=0,id=texture,z=0){
    return game.spawn({texture,x,y,width,frame,id,z,layer:'world'});
}
export function menuButton(id:string,text:string,y:number,action:()=>void,style='good',h=70,icon?:string,disabled=false){
    return game.ui.button({id,anchor:'center',y:y-360,h,text,style,icon,disabled,onClick:()=>{
        game.sound.play('pick');action();
    }});
}
export function mute(){
    game.ui.muteButton({id:'ton',onClick:()=>game.save.write('stumm',game.sound.muted)});
}
export function backdrop(dim=false){
    game.background.picture('cover','cover');
    if(dim)picture('veil',640,360,1280);
    for(let i=0;i<17;i++){
        const s=picture('glint',game.rng.int(80,1200),game.rng.int(130,660),game.rng.int(8,21),0,'licht');
        game.tween.to(s,{y:s.y-44,alpha:0},{duration:game.rng.between(1.3,3.8),loop:true,yoyo:true});
    }
    for(const [x,y] of [[343,341],[822,477],[1080,198]]){
        const b=picture('butterfly',x,y,45);
        game.tween.to(b,{x:x+52,y:y-65,rot:.38},{duration:x/325+1,yoyo:true,loop:true});
        game.tween.to(b,{sx:.34},{duration:.24,yoyo:true,loop:true});
    }
}
export function fadeIn(){
    const shade=picture('veil',640,360,1280,0,'blende',100);
    game.tween.to(shade,{alpha:0},{duration:.26,onComplete:()=>shade.destroy()});
}
