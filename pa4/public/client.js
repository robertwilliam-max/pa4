const socket = io();

function registerSocketFromLocalStorage(){
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!user) return;
  socket.emit('register', user);
}

socket.on('connect', ()=>{
  registerSocketFromLocalStorage();
});

socket.on('initialOrders', (orders) => {
  console.log('Initial orders', orders);
});

socket.on('newOrder', (order)=>{
  console.log('New order arrived', order);
});

socket.on('orderUpdated', (order)=>{
  console.log('Order updated', order);
});

socket.on('personalNotification', (order)=>{
  alert(`Pedido #${order._id || order.id} para Mesa ${order.mesa} está ahora: ${order.estado}`);
});
