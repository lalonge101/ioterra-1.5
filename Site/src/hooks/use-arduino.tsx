import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

type AnyObject = { [k: string]: any };

export function useArduino(serverUrl = (import.meta.env.VITE_GATEWAY_URL as string) || 'http://localhost:3001') {
  const socketRef = useRef<Socket | null>(null);
  const [data, setData] = useState<AnyObject | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    try {
      const socket = io(serverUrl, { transports: ['websocket'] });
      socketRef.current = socket;

      socket.on('connect', () => setConnected(true));
      socket.on('disconnect', () => setConnected(false));

      socket.on('arduino:data', (payload: AnyObject) => {
        setData(payload);
      });

      socket.on('arduino:raw', (line: string) => {
        // opcional: guardar raw em data
        setData((prev) => ({ ...prev, raw: line }));
      });

      return () => {
        socket.disconnect();
        socketRef.current = null;
      };
    } catch (err) {
      console.error('useArduino init error', err);
    }
  }, [serverUrl]);

  const sendCommand = async (cmd: AnyObject) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('command', cmd);
      return { ok: true };
    }

    // fallback para REST
    try {
      const res = await fetch(`${serverUrl}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cmd),
      });
      return await res.json();
    } catch (err) {
      return { ok: false, error: (err as Error).message };
    }
  };

  return { data, connected, sendCommand };
}
