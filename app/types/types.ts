export type Player ={
    id:string;
    score:number;
    name:string;
    isDrawing:boolean;
    leader?:boolean;
    avatar:string;
}

export type Chat ={
    playerId:string;
    username:string;
    message:string;
    color:boolean;
}

export type correctGuess = {
    playerId:string;
    username:string;
}

export type Round = {
    drawerId: string;
    wordHint: string;
    roundTime: number;
    currentRound: number;
    maxRounds: number;
};