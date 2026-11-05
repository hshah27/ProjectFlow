import type { Server as HttpServer } from 'node:http';
import jwt from 'jsonwebtoken';
import { WebSocket, WebSocketServer } from 'ws';

import { config } from '../config.js';

type TaskSocket = WebSocket & { userId?: string };

let socketServer: WebSocketServer | undefined;

export function attachTaskSocket(server: HttpServer) {
  const taskSocketServer = new WebSocketServer({ noServer: true });
  socketServer = taskSocketServer;

  server.on('upgrade', (request, socket, head) => {
    const requestUrl = new URL(request.url ?? '/', 'http://localhost');
    if (requestUrl.pathname !== '/ws/tasks') return;

    const token = requestUrl.searchParams.get('token');
    let userId: string | undefined;
    try {
      const payload = token ? jwt.verify(token, config.jwtSecret) : null;
      if (payload && typeof payload !== 'string' && typeof payload.sub === 'string') {
        userId = payload.sub;
      }
    } catch {
      userId = undefined;
    }

    if (!userId) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }

    taskSocketServer.handleUpgrade(request, socket, head, (client) => {
      const taskSocket = client as TaskSocket;
      taskSocket.userId = userId;
      taskSocketServer.emit('connection', taskSocket, request);
    });
  });

  taskSocketServer.on('connection', (client) => {
    client.send(JSON.stringify({ type: 'tasks.connected' }));
  });
}

export function notifyTasksChanged(userId: string) {
  if (!socketServer) return;

  const message = JSON.stringify({ type: 'tasks.updated' });
  socketServer.clients.forEach((client) => {
    const taskSocket = client as TaskSocket;
    if (taskSocket.userId === userId && taskSocket.readyState === WebSocket.OPEN) {
      taskSocket.send(message);
    }
  });
}

export function closeTaskSocket() {
  socketServer?.close();
  socketServer = undefined;
}
