const jwt = require('jsonwebtoken');
const appEvents = require('../events/appEvents');

module.exports = function initChat(io) {
  // Only authenticated users can open a socket: client sends { auth: { token } }
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('No token provided'));
    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id} (${socket.user.username})`);

    socket.on('joinRoom', (room = 'general') => {
      socket.join(room);
      socket.room = room;
      console.log(`${socket.id} joined room ${room}`);
      socket.to(room).emit('system', `${socket.user.username} joined ${room}`);
    });

    socket.on('chatMessage', (text) => {
      if (!socket.room || typeof text !== 'string' || !text.trim()) return;
      const msg = { room: socket.room, username: socket.user.username, text: text.trim(), time: new Date() };
      io.to(socket.room).emit('chatMessage', msg);
      appEvents.emit('chat:message', msg); // logged by EventEmitter listener
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
      if (socket.room) socket.to(socket.room).emit('system', `${socket.user.username} left`);
    });
  });
};
