export class Player {
    id: string;
    name: string;
    score: number;
    isDrawing: boolean;
    leader:boolean;
    avatar:string;
  
    constructor(id: string, name: string , avatar:string) {
      this.id = id;
      this.name = name;
      this.score = 0;
      this.isDrawing = false;
      this.leader = false;
      this.avatar = avatar
    }
  
    addScore(points: number) {
      this.score += points;
    }
  }
  