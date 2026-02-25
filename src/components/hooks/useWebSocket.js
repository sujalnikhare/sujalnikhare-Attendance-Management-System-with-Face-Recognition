// src/hooks/useWebSocket.js
import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';

const useWebSocket = (options = {}) => {
  const [messages, setMessages] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState(null);
  const { user } = useSelector((state) => state.auth);

  const connectWebSocket = useCallback(() => {
    if (!user || !user._id) {
      console.log('No user found, skipping WebSocket connection');
      return;
    }

    try {
      // Use wss:// for HTTPS, ws:// for HTTP
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      console.log('🔌 Connecting to WebSocket:', wsUrl);
      const newSocket = new WebSocket(wsUrl);
      
      newSocket.onopen = () => {
        console.log('✅ WebSocket connected');
        setIsConnected(true);
        
        // Send authentication message
        if (user) {
          const authMessage = {
            type: 'auth',
            userId: user._id,
            token: localStorage.getItem('token')
          };
          newSocket.send(JSON.stringify(authMessage));
        }
      };
      
      newSocket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          console.log('📨 WebSocket message received:', message);
          
          // Call onMessage callback if provided
          if (options.onMessage) {
            options.onMessage(message);
          }
          
          setMessages(prev => {
            const newMessages = [...prev, message];
            // Keep only last 50 messages
            return newMessages.slice(-50);
          });
        } catch (error) {
          console.error('❌ Error parsing WebSocket message:', error);
        }
      };
      
      newSocket.onclose = () => {
        console.log('🔌 WebSocket disconnected');
        setIsConnected(false);
        
        // Try to reconnect after 5 seconds
        setTimeout(() => {
          if (user && options.reconnect !== false) {
            connectWebSocket();
          }
        }, 5000);
      };
      
      newSocket.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        setIsConnected(false);
      };
      
      setSocket(newSocket);
    } catch (error) {
      console.error('❌ Failed to create WebSocket:', error);
    }
  }, [user, options]);

  // Connect on mount and when user changes
  useEffect(() => {
    if (user) {
      connectWebSocket();
    }
    
    return () => {
      if (socket) {
        console.log('🧹 Cleaning up WebSocket');
        socket.close();
      }
    };
  }, [user, connectWebSocket, socket]);

  // Send message function
  const sendMessage = useCallback((message) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      try {
        const messageObj = {
          type: 'message',
          data: message,
          timestamp: new Date().toISOString(),
          userId: user?._id
        };
        socket.send(JSON.stringify(messageObj));
        console.log('📤 Message sent via WebSocket:', messageObj);
        return true;
      } catch (error) {
        console.error('❌ Error sending WebSocket message:', error);
        return false;
      }
    } else {
      console.warn('⚠️ WebSocket not connected, cannot send message');
      return false;
    }
  }, [socket, user]);

  // Clear messages function
  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    sendMessage,
    isConnected,
    clearMessages,
    reconnect: connectWebSocket
  };
};

export default useWebSocket;