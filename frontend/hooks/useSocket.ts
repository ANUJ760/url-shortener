'use client';
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export type ClickEvent = {
    shortCode: string
    destination: string
    country: string
    clickCount: number
    clickedAt: string
}

export const useSocket = () => {
    const [clicks, setClicks] = useState<ClickEvent[]>([]);
    const [totalClicks, setTotalClicks] = useState(0);
    const [connected, setConnected] = useState(false)

    useEffect(() => {
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
        const socket: Socket = io(backendUrl);

        socket.on('connect', () => {
            setConnected(true)
        })

        socket.on('disconnect', () => {
            setConnected(false)
        })

        socket.on('url-click', (data: ClickEvent) => {
            setTotalClicks((prev) => prev + 1);
            setClicks((prev) => [data, ...prev].slice(0, 8));
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    return { totalClicks, clicks, connected };
};
