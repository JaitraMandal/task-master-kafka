const WebSocket = require("ws");

let wss;
const clients = new Set();

function initWebSocketServer(server) {
   wss = new WebSocket.Server({
    server,
    verifyClient: (info, done) => {
      const origin = info.origin;
      const allowedOrigins = ['http://localhost:4200'];      

      if (allowedOrigins.includes(origin)) {
        done(true);  
      } else {
        console.warn('🚫 Blocked origin:', origin);
        done(false, 403, 'Forbidden');
      }
    }
  });

  wss.on("connection", (ws) =>  {
    clients.add(ws);
    console.log("Client connected, total:", clients.size);  
    ws.on("close", () => {
      clients.delete(ws);
      console.log("Client disconnected, total:", clients.size);
    });
  });
}

function broadcast(data) {
  const message = JSON.stringify(data);
  for(const client of clients) {
    if(client.readyState === WebSocket.OPEN){
      client.send(message);
    }
  }
}

module.exports = { initWebSocketServer, broadcast };