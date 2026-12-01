'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './auth-context';

interface SocketContextType {
  socket: Socket | null;
  connected: boolean;
  unreadNotifications: number;
  setUnreadNotifications: React.Dispatch<React.SetStateAction<number>>;
  latestEvent: { type: string; payload: any } | null;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  connected: false,
  unreadNotifications: 0,
  setUnreadNotifications: () => {},
  latestEvent: null,
});

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { token, organization } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [latestEvent, setLatestEvent] = useState<{ type: string; payload: any } | null>(null);

  useEffect(() => {
    if (!token) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';
    const s = io(wsUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    s.on('connect', () => {
      setConnected(true);
      if (organization?.id) {
        s.emit('join:org', organization.id);
      }
    });

    s.on('disconnect', () => {
      setConnected(false);
    });

    s.on('notification:new', (notif) => {
      setUnreadNotifications((prev) => prev + 1);
      setLatestEvent({ type: 'notification:new', payload: notif });
    });

    s.on('task:status_changed', (payload) => {
      setLatestEvent({ type: 'task:status_changed', payload });
    });

    s.on('workflow:executed', (payload) => {
      setLatestEvent({ type: 'workflow:executed', payload });
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [token, organization?.id]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        unreadNotifications,
        setUnreadNotifications,
        latestEvent,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
