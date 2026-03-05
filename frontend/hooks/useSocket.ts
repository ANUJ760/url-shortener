'use client';
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export const useSocket = () => {
    const [clicks, setClicks] = useState<any[]>([]);
    const [totalClicks, setTotalClicks] = useState(0);

    useEffect(() => {
        // Connect to your Node.js backend
        const socket: Socket = io('http://localhost:5000');

        socket.on('url-click', (data) => {
            console.log('New click received:', data);
            setTotalClicks((prev) => prev + 1);
            setClicks((prev) => [data, ...prev].slice(0, 5)); // Keep last 5 clicks
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    return { totalClicks, clicks };
};