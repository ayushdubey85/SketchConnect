import { log } from '../utils/logger';
import { GameManager } from './gameManager';

export class RoomManager {
  private rooms: Map<string, GameManager> = new Map();

  getRoom(roomId: string ,  io?: any , userId?:string): GameManager {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new GameManager(
        () => io.to(roomId).emit('halfwayReached'),
        (results , word) => io.to(roomId).emit('roundEnded', results , word) ,
        (results) => io.to(roomId).emit('gameEnded', results) ,
        (roundData , drawerId , word)=> {io.to(roomId).emit("roundStarted" , roundData);io.to(drawerId).emit("word" , word);} , 
        (errorCode)=>errorCode==1 ? io.to(roomId).emit("cannotStart" , "Game Over" ) : io.to(roomId).emit("cannotStart" , "Insufficient Players"),
        (time:number)=>io.to(roomId).emit("time" , time),
        
        userId
      ));
      log(`🛋️ Created new room: ${roomId}`);
    }
    return this.rooms.get(roomId)!;
  }

  removeRoom(roomId: string) {
    if (this.rooms.has(roomId) && this.getRoom(roomId).getPlayers().length === 0) {
      this.rooms.delete(roomId);
      log(`🏚️ Room ${roomId} removed (empty)`);
    }
  }

  getActiveRooms() {
    return Array.from(this.rooms.keys());
  }
}

export const roomManager = new RoomManager();
