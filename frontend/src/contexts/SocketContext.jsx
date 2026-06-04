import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const { token, user } = useAuth();
    const [socket, setSocket] = useState(null);
    const [onlineUsers, setOnlineUsers] = useState(new Set());

    useEffect(() => {
        if (token && user) {
            const newSocket = io('http://localhost:5000', {
                query: { token }
            });

            newSocket.on('connect', () => {
                console.log('Connected to socket server');
            });

            newSocket.on('user_status', (data) => {
                setOnlineUsers(prev => {
                    const newSet = new Set(prev);
                    if (data.status === 'online') {
                        newSet.add(Number(data.user_id));
                    } else {
                        newSet.delete(Number(data.user_id));
                    }
                    return newSet;
                });
            });

            newSocket.on('online_users', (data) => {
                setOnlineUsers(new Set(data.users.map(Number)));
            });

            setSocket(newSocket);

            return () => newSocket.close();
        }
    }, [token, user]);

    return (
        <SocketContext.Provider value={{ socket, onlineUsers }}>
            {children}
        </SocketContext.Provider>
    );
};
