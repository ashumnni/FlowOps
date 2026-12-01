import http from 'http';
import { app } from './app';
import { env } from './config/env';
import { initSocketServer } from './sockets/socket';

const server = http.createServer(app);

// Initialize real-time WebSocket server
initSocketServer(server);

server.listen(env.PORT, () => {
  console.log(`🚀 FlowOps API Server running on port ${env.PORT}`);
  console.log(`📑 OpenAPI Documentation available at http://localhost:${env.PORT}/api-docs`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});
