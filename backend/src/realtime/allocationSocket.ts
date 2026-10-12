import type { Server as HttpServer } from 'node:http';
import jwt from 'jsonwebtoken';
import { WebSocket, WebSocketServer } from 'ws';

import { config } from '../config.js';

type AllocationSocket = WebSocket & {
  managerId?: string;
};

let socketServer: WebSocketServer | undefined;

export function attachAllocationSocket(server: HttpServer) {
  socketServer = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const requestUrl = new URL(request.url ?? '/', 'http://localhost');
    if (requestUrl.pathname !== '/ws/allocation') {
      socket.destroy();
      return;
    }

    const token = requestUrl.searchParams.get('token');
    let managerId: string | undefined;

    try {
      const payload = token ? jwt.verify(token, config.jwtSecret) : null;
      if (
        payload &&
        typeof payload !== 'string' &&
        typeof payload.sub === 'string' &&
        ['MANAGER', 'ADMIN'].includes(String(payload.role))
      ) {
        managerId = payload.sub;
      }
    } catch {
      managerId = undefined;
    }

    if (!managerId) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }

    socketServer?.handleUpgrade(request, socket, head, (client) => {
      const allocationSocket = client as AllocationSocket;
      allocationSocket.managerId = managerId;
      socketServer?.emit('connection', allocationSocket, request);
    });
  });

  socketServer.on('connection', (client) => {
    client.send(JSON.stringify({ type: 'allocation.connected' }));
  });
}

export function notifyAllocationChanged(managerId: string) {
  if (!socketServer) return;

  const message = JSON.stringify({ type: 'allocation.updated' });
  socketServer.clients.forEach((client) => {
    const allocationSocket = client as AllocationSocket;
    if (
      allocationSocket.managerId === managerId &&
      allocationSocket.readyState === WebSocket.OPEN
    ) {
      allocationSocket.send(message);
    }
  });
}

export function closeAllocationSocket() {
  socketServer?.close();
  socketServer = undefined;
}
