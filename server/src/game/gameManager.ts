import { log } from '../utils/logger';
import { Player } from './player';

export class GameManager {
  private players: Map<string, Player> = new Map();
  private currentTurnIndex: number = 0;
  private wordList: string[] = ['apple', 'banana', 'cat', 'dog'];
  private currentWord: string = '';
  private timer: NodeJS.Timeout | null = null;
  private timeLeft: number = 60;
  private totalTime: number = 60;
  private currentRound: number = 0;
  private maxRounds: number = 3;
  private timeEmitter: NodeJS.Timeout|null=null;
  private guessCount:number = 0;
  leader:string="";

  private onHalfway: () => void;
  private onRoundEnd: (results: Player[] , word:string) => void;
  private onGameEnd: (winner: Player[] | null) => void;
  private startRound: (rounData: any , drawerId:string , word:string) =>void;
  public emitError : (errorCode:number)=>void;
  public emitTime: (time:number)=>void;


  constructor(
    onHalfway: () => void,
    onRoundEnd: (results: Player[] , word:string) => void,
    onGameEnd: (winner: Player[]  | null) => void ,
    startRound: (rounData: any , drawerId:string , word:string) =>void,
    emitError : (errorCode:number)=>void,
    emitTime : (time:number)=>void,
    leader?:string
  ) {
    this.onHalfway = onHalfway;
    this.onRoundEnd = onRoundEnd;
    this.onGameEnd = onGameEnd;
    this.startRound = startRound
    this.emitError = emitError;
    this.emitTime = emitTime;
    if(leader) this.leader = leader;
  }

  addPlayer(id: string, name: string , avatar:string) {
    // console.log("inside new player")
    // console.log("ss: " , this.players)
    if (!this.players.has(id)) {
      const newPlayer = new Player(id , name , avatar)
      // console.log("created new player ::" , newPlayer)
      if(this.leader===id) newPlayer.leader = true;
      this.players.set(id, newPlayer);
      log(`✅ Player added: ${name}`);
      return newPlayer
    }
    else this.players.get(id)
  }

  removePlayer(id: string) {
    const player = this.players.get(id)
    if(player?.leader===true){
      this.players.delete(id);
      try {
        this.getPlayers()[0].leader=true
        this.leader = this.getPlayers()[0].id
      } catch (error) {}
    }
    else this.players.delete(id);

    
  }

    getPlayers() {
      return Array.from(this.players.values());
    }

  async startNewRound() {
    if (this.players.size < 2) return this.emitError(0);

    if (this.currentRound >= this.maxRounds) {
      this.endGame();
      this.startNewGame()
      return this.emitError(1);
    }

    this.timeEmitter = null;
    this.timer = null;
    this.currentRound++;
    log(`🎯 Starting round ${this.currentRound}/${this.maxRounds}`);

    this.currentTurnIndex = (this.currentTurnIndex + 1) % this.players.size;
    this.currentWord = this.pickRandomWord();
    this.timeLeft = this.totalTime;

    const drawer = this.getPlayers()[this.currentTurnIndex];
    drawer.isDrawing = true;
    log(`🖌️ Drawer: ${drawer.name}, Word: ${this.currentWord}`);

    this.startTimer();
    this.startRound({drawerId: drawer.id,
      wordHint: this.getWordHint(),
      roundTime: this.totalTime,
      currentRound: this.currentRound,
      maxRounds: this.maxRounds,
    } , drawer.id ,this.currentWord)
  }

  private startTimer() {
    if (this.timer) clearTimeout(this.timer);
    this.timeLeft = 60;
    this.timeEmitter = setInterval(()=>{
      if(this.timeLeft>0) {
        this.timeLeft--;
        this.emitTime(this.timeLeft)
      }
      else clearInterval(this.timeEmitter!);
    } , 1000)
    setTimeout(() => {
      log('⏳ Halfway reached');
      this.onHalfway();
    }, this.totalTime * 500);

    this.timer = setTimeout(() => {
      this.endRound();
    }, this.totalTime * 1000);
  }

  private endRound() {
    this.guessCount = 0;
    log(`🚨 Round ${this.currentRound} ended - Word was: ${this.currentWord}`);
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    if(this.timeEmitter) clearInterval(this.timeEmitter)
    this.timeLeft = 11;
    this.timeEmitter=setInterval(()=>{
      if(this.timeLeft>0) {
        this.timeLeft--;
        this.emitTime(this.timeLeft)
      }
      else clearInterval(this.timeEmitter!);
    } , 1000);

    const results = this.getPlayers()

    this.onRoundEnd(results , this.currentWord);

    if (this.currentRound < this.maxRounds) {
      log("🆕 Starting new round ")
      setTimeout(() => this.startNewRound(), 12000);
    } else {
      this.endGame();
    }
  }

  startNewGame(){
    this.getPlayers().forEach(player=>player.score=0)
    this.currentRound = 0;
    this.currentTurnIndex = 0;
    log("Starting new round in 10 secs")
  }

  

  private calculateScore(timeLeft: number): number {
    const baseScore = 100;
    const bonus = (timeLeft / this.totalTime) * 100;
    return Math.round(baseScore + bonus);
  }



  checkGuess(playerId: string, guess: string) {
    if (guess.toLowerCase() === this.currentWord.toLowerCase()) {
      const score = this.calculateScore(this.timeLeft);

      const player = this.players.get(playerId);
      if (player) {
        player.score += score;
        this.guessCount++;
        log(`🎉 ${player.name} guessed correctly! +${score} points`);
        if(this.guessCount===this.getPlayers().length-1) this.endRound();
      }

      return true;
    }
    return false;
  }

  private endGame() {
    log('🏁 Game over!');
    const winner = this.getPlayers();
    this.onGameEnd(winner);
  }

  private getWinner() {
    const players = this.getPlayers();
    if (players.length === 0) return null;

    players.sort((a, b) => b.score - a.score);
    const topPlayer = players[0];
    return {
      playerId: topPlayer.id,
      score: topPlayer.score,
    };
  }

  private pickRandomWord() {
    return this.wordList[Math.floor(Math.random() * this.wordList.length)];
  }

  private getWordHint() {
    return this.currentWord.replace(/./g, '_ ');
  }
}
