import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { io } from 'socket.io-client';
import { SocketContext } from './socket-context';
import { getToken } from '../utils/authStorage';

export const SocketProvider = ({ children }) => {
  const location = useLocation();
  const [token, setToken] = useState(() => getToken());
  const [socket, setSocket] = useState(null);
  const [activeUsers, setActiveUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const refreshToken = () => setToken(getToken());

    refreshToken();
    window.addEventListener('storage', refreshToken);
    window.addEventListener('auth:changed', refreshToken);

    return () => {
      window.removeEventListener('storage', refreshToken);
      window.removeEventListener('auth:changed', refreshToken);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    const nextSocket = io(import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL || undefined, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSocket(nextSocket);

    nextSocket.on('socket:ready', ({ activeUsers: users = [] }) => {
      setActiveUsers(users);
    });
    nextSocket.on('users:active', setActiveUsers);
    nextSocket.on('connections:changed', (notification) => {
      setNotifications((current) => [notification, ...current].slice(0, 6));
    });
    nextSocket.on('connect_error', (error) => {
      console.error('Socket connection failed:', error.message);
    });

    return () => {
      nextSocket.disconnect();
      setSocket(null);
      setActiveUsers([]);
    };
  }, [token]);

  const activeUserIds = useMemo(
    () => new Set(activeUsers.map((user) => user._id)),
    [activeUsers]
  );

  const value = useMemo(() => ({
    socket,
    activeUsers,
    activeUserIds,
    notifications,
    clearNotifications: () => setNotifications([]),
  }), [socket, activeUsers, activeUserIds, notifications]);

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
