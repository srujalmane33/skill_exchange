import { createContext } from 'react';

export const SocketContext = createContext({
  socket: null,
  activeUsers: [],
  activeUserIds: new Set(),
  notifications: [],
  clearNotifications: () => {},
});
