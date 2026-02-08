import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      // Connect to Socket.IO server
      const newSocket = io('http://localhost:5000', {
        transports: ['websocket'],
      });

      newSocket.on('connect', () => {
        console.log('Socket connected:', newSocket.id);
        
        // Join user room
        if (user.role === 'user') {
          newSocket.emit('joinUserRoom', user._id || user.id);
        }
        
        // Join restaurant room if user is restaurant owner
        if (user.role === 'restaurant' && user.restaurantId) {
          newSocket.emit('joinRestaurantRoom', user.restaurantId);
        }
        
        // Join delivery room if user is delivery agent
        if (user.role === 'delivery') {
          newSocket.emit('joinDeliveryRoom', user._id || user.id);
        }
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
      });

      newSocket.on('error', (error) => {
        console.error('Socket error:', error);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, [isAuthenticated, user]);

  const value = {
    socket,
    isConnected: socket?.connected || false,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

