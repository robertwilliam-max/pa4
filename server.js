const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));
app.use(bodyParser.json());
app.use(cors());

// MongoDB connection: set MONGODB_URI environment variable before running.
// Example: MONGODB_URI="mongodb://localhost:27017/pedidos" npm start
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pedidos';
mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Schemas
const userSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  password: String,
  role: String
});

const orderSchema = new mongoose.Schema({
  mesa: String,
  items: [String],
  estado: String,
  mozo: String,
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Order = mongoose.model('Order', orderSchema);

// Seed minimal users if not present (only on first run)
async function seedUsers(){
  const count = await User.countDocuments();
  if (count === 0) {
    await User.create([
      { username: 'mozo1', password: '1234', role: 'mozo' },
      { username: 'mozo2', password: 'abcd', role: 'mozo' },
      { username: 'cocinero1', password: 'admin', role: 'cocinero' }
    ]);
    console.log('Seeded users');
  }
}
seedUsers().catch(()=>{});

// Simple auth route (DO NOT use in production as-is)
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
  const user = await User.findOne({ username, password }).lean();
  if (!user) return res.status(401).json({ error: 'Credenciales inválidas' });
  const { password: _, ...safe } = user;
  res.json(safe);
});

// Endpoint to list orders (optional)
app.get('/api/orders', async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).lean();
  res.json(orders);
});

// WebSockets / Socket.IO
const socketsByUsername = {};

io.on('connection', (socket) => {
  console.log('socket connected', socket.id);

  socket.on('register', async (payload) => {
    if (!payload || !payload.username) return;
    socketsByUsername[payload.username] = socket.id;
    socket.data.username = payload.username;
    socket.data.role = payload.role;
    if (payload.role === 'cocinero') socket.join('cocina');
    if (payload.role === 'mozo') socket.join('mozos');
    // send recent orders from DB
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    socket.emit('initialOrders', orders);
  });

  socket.on('createOrder', async (order) => {
    // order: { mesa, items:[], mozo }
    const newOrder = new Order({ mesa: order.mesa, items: order.items, estado: 'En Preparación', mozo: order.mozo });
    await newOrder.save();
    io.to('cocina').emit('newOrder', newOrder);
    socket.emit('orderCreated', newOrder);
    io.to('mozos').emit('ordersList', await Order.find().sort({ createdAt: -1 }).lean());
  });

  socket.on('updateOrder', async ({ id, estado }) => {
    const ord = await Order.findById(id);
    if (!ord) return;
    ord.estado = estado;
    await ord.save();
    io.to('cocina').emit('orderUpdated', ord);
    io.to('mozos').emit('orderUpdated', ord);
    const mozoSocketId = socketsByUsername[ord.mozo];
    if (mozoSocketId) io.to(mozoSocketId).emit('personalNotification', ord);
  });

  socket.on('disconnect', () => {
    const username = socket.data.username;
    if (username) delete socketsByUsername[username];
    console.log('socket disconnected', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
