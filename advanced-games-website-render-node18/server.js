const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const path = require('path');

// ✅ Serve static files from current folder
app.use(express.static(path.join(__dirname)));

let players = {};

io.on('connection', socket => {
  console.log('a user connected: ' + socket.id);

  players[socket.id] = {
    x: 100,
    y: 100,
    color: '#' + Math.floor(Math.random() * 16777215).toString(16)
  };

  socket.emit('currentPlayers', players);
  socket.broadcast.emit('newPlayer', { id: socket.id, ...players[socket.id] });

  socket.on('playerMovement', data => {
    players[socket.id].x = data.x;
    players[socket.id].y = data.y;
    socket.broadcast.emit('playerMoved', { id: socket.id, ...players[socket.id] });
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
    io.emit('playerDisconnected', socket.id);
  });
});

// ✅ Use Render's provided PORT
const PORT = process.env.PORT || 3000;
http.listen(PORT, () => console.log(`Server running on port ${PORT}`));