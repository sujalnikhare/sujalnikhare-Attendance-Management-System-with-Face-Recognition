// src/components/WebSocketProvider.jsx
import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { wsService } from '../services/api.service';
import { handleWebSocketUpdate } from '../store/slices/adminSlice';

const WebSocketProvider = ({ children }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    // Connect WebSocket
    wsService.connect();

    // Subscribe to admin updates
    const unsubscribeAdmin = wsService.subscribe('admin_updates', (data) => {
      dispatch(handleWebSocketUpdate(data));
    });

    // Subscribe to employee updates
    const unsubscribeEmployee = wsService.subscribe('employee_updates', (data) => {
      // Handle employee-side updates
      console.log('Employee update:', data);
    });

    return () => {
      unsubscribeAdmin();
      unsubscribeEmployee();
      wsService.disconnect();
    };
  }, [dispatch]);

  return <>{children}</>;
};

export default WebSocketProvider;