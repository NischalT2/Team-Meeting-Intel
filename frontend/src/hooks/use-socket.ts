'use client';

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export function useSocket(meetingId: string | null) {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!meetingId) return;

    // Connect to socket server
    const socket = io(API_URL, {
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket connected');
      setIsConnected(true);
      socket.emit('join-meeting', meetingId);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leave-meeting', meetingId);
        socketRef.current.disconnect();
      }
    };
  }, [meetingId]);

  return {
    socket: socketRef.current,
    isConnected,
    emit: (event: string, data: any) => {
      if (socketRef.current?.connected) {
        socketRef.current.emit(event, data);
      }
    },
    on: (event: string, callback: (data: any) => void) => {
      socketRef.current?.on(event, callback);
    },
    off: (event: string, callback?: (data: any) => void) => {
      socketRef.current?.off(event, callback);
    },
  };
}

