import express , { Request, Response } from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { handleGameSocket } from './socket/gameSocket';
import { PORT, CORS_OPTIONS } from './config';

const app = express();
const server = createServer(app);
const io = new Server(server, { cors: CORS_OPTIONS });

app.use(cors());
 
app.get('/', (req: Request, res: Response) => {
  res.send('🚀 Server running')});


io.on('connection', (socket) => handleGameSocket(io, socket));

server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
