import {game} from './engine.js';
export function score(){
    const pluck=(notes:number[],duration=.28)=>({notes,duration,type:'triangle' as const,volume:.28});
    const rustle=(freq:number,end:number)=>({type:'noise' as const,filter:{type:'lowpass' as const,freq,freqEnd:end},duration:.24,volume:.21});
    game.sound.defineAll({
        pick:pluck([580,790],.095),clear:rustle(2100,230),water:pluck([650,510,850,640,1030]),
        plant:pluck([250,480],.13),ripe:pluck([660,990]),harvest:pluck([523,660,784],.23),
        wrong:pluck([277,220],.21),safe:rustle(3400,200),rest:pluck([392,494,587,784],.56),
        unlock:pluck([440,554,659,880],.48),treasure:pluck([523,659,784,1046,1318],.68),
        sleep:pluck([392,330,294,262],.9),victory:pluck([523,659,784,1046,784,988,1175,1319],1.2),
        meadow:[
            {type:'triangle',tempo:86,volume:.085,gate:.8,notes:'E5:3 G5 A5:2 G5:2 E5:4 -:4 D5:3 E5 G5:4 C5:6 -:2 A4:3 C5 E5:2 G5:2 A5:4 -:4 G5:3 E5 D5:4 C5:6 -:2'},
            {type:'sine',tempo:86,volume:.10,gate:.78,notes:'C3:4 G3:4 E4:4 G3:4 G3:4 D4:4 B3:4 D4:4 F3:4 C4:4 A3:4 C4:4 G3:4 D4:4 C3:4 G3:4'},
        ],
    });
}

