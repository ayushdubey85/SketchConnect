import { Server, Socket } from 'socket.io';
import { roomManager } from '../game/roomManager';
import { log } from '../utils/logger';
export const handleGameSocket = (io: Server, socket: Socket) => {
  log(`⚡ User connected: ${socket.id}`);

  socket.on('joinRoom', ({ name, roomId , avatar }) => {
    socket.join(roomId);

    const game = roomManager.getRoom(roomId , io , socket.id);
    const newPlayer = game.addPlayer(socket.id, name , avatar);
    io.to(socket.id).emit("uid" , socket.id)
    // console.log("This new player :: " , newPlayer)
    // console.log("players data :: " , game.getPlayers())

    io.to(roomId).emit('updatePlayers', game.getPlayers() , newPlayer);

    log(`${name} joined room ${roomId}`);
  });

  socket.on('startRound', (roomId) => {
    const game = roomManager.getRoom(roomId);
    // console.log("want to start round :: " , socket.id)
    if (!(game.leader===socket.id)) return io.to(roomId).emit("notLeader")
    // console.log("game starting by :: " , socket.id)

    game.startNewRound()
    // console.log("G")

})

  socket.on('guess', ({ roomId, guess }) => {
    const game = roomManager.getRoom(roomId);
    const correct = game.checkGuess(socket.id , guess);

    if (correct) {
      io.to(roomId).emit('correctGuess', { playerId: socket.id, guess });
    } else {
      io.to(roomId).emit('chat', { playerId: socket.id, message: guess });
    }
  });

  socket.on('startPath', ({ roomId, x, y }) => {
    socket.to(roomId).emit('startPath', { x, y });
  });
  
  socket.on('drawLine', ({ roomId, x, y, color, width }) => {
    socket.to(roomId).emit('drawLine', { x, y, color, width });
  });
  
  socket.on('setConfig', ({ roomId, color, width }) => {
    socket.to(roomId).emit('setConfig', { color, width });
  });
  
  socket.on('clearCanvas', ({ roomId }) => {
    socket.to(roomId).emit('clearCanvas');
  });
  

  socket.on('disconnect', () => {
    roomManager.getActiveRooms().forEach((roomId) => {
      const game = roomManager.getRoom(roomId);
      game.removePlayer(socket.id);

      io.to(roomId).emit('updatePlayers', game.getPlayers());
      roomManager.removeRoom(roomId);
      if(game.getPlayers().length === 0){
        log(`🏚️ Room ${roomId} removed (empty)`);
        roomManager.removeRoom(roomId);
      }
    });

    log(`❌ User disconnected: ${socket.id}`);
  });
};

