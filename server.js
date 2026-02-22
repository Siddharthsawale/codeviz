const { createServer } = require('http');
const { Server } = require('socket.io');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = 3001;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(handle);
  const io = new Server(httpServer, {
    cors: {
      origin: 'http://localhost:3000',
      methods: ['GET', 'POST'],
    },
  });

  const rooms = new Map();
  let userCount = 0;

  io.on('connection', (socket) => {
    userCount++;
    io.emit('user-count', userCount);

    socket.on('join-room', (roomId) => {
      socket.join(roomId);
      if (!rooms.has(roomId)) {
        rooms.set(roomId, { code: '', users: new Set() });
      }
      rooms.get(roomId).users.add(socket.id);
      socket.to(roomId).emit('user-joined', socket.id);
    });

    socket.on('code-change', (data) => {
      const { roomId, code } = data;
      if (rooms.has(roomId)) {
        rooms.get(roomId).code = code;
        socket.to(roomId).emit('code-update', code);
      }
    });

    socket.on('disconnect', () => {
      userCount--;
      io.emit('user-count', userCount);
      
      // Remove user from all rooms
      rooms.forEach((room, roomId) => {
        if (room.users.has(socket.id)) {
          room.users.delete(socket.id);
          if (room.users.size === 0) {
            rooms.delete(roomId);
          }
        }
      });
    });
  });

  httpServer.once('error', (err) => {
    console.error(err);
    process.exit(1);
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
