// frontend/src/components/utils/websocket.js
import { store } from '../store/store';
import { toast } from 'react-toastify';

class WebSocketService {
  constructor() {
    this.socket = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
    this.eventListeners = new Map();
    this.connected = false;
  }

  // Connect to WebSocket server
  connect() {
    // Don't connect if already connected or connecting
    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('No token found, skipping WebSocket connection');
        return;
      }

      // Construct WebSocket URL
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = process.env.REACT_APP_WS_HOST || window.location.hostname;
      const port = process.env.REACT_APP_WS_PORT || '5000';
      const wsUrl = `${protocol}//${host}:${port}?token=${token}`;
      
      console.log('Connecting to WebSocket:', wsUrl);
      this.socket = new WebSocket(wsUrl);

      this.setupEventListeners();
      
    } catch (error) {
      console.error('Error creating WebSocket connection:', error);
    }
  }

  // Setup WebSocket event listeners
  setupEventListeners() {
    this.socket.onopen = () => {
      console.log('✅ WebSocket connected successfully');
      this.connected = true;
      this.reconnectAttempts = 0;
      this.emit('connected', {});
      
      // Subscribe to user-specific events
      const user = store.getState().auth?.user;
      if (user?._id) {
        this.send({
          type: 'join-user-room',
          userId: user._id
        });
        
        // If admin, join admin rooms
        if (user.role === 'admin' || user.role === 'manager') {
          this.send({
            type: 'join-admin-room'
          });
          this.send({
            type: 'join-admin-leaves-room'
          });
        }
      }
    };

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('📨 WebSocket message received:', data);
        this.handleIncomingMessage(data);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error, event.data);
      }
    };

    this.socket.onclose = (event) => {
      console.log('🔌 WebSocket disconnected:', event.code, event.reason);
      this.connected = false;
      this.emit('disconnected', { code: event.code, reason: event.reason });
      
      // Attempt to reconnect if not a normal closure
      if (event.code !== 1000) {
        this.attemptReconnect();
      }
    };

    this.socket.onerror = (error) => {
      console.error('WebSocket error:', error);
      this.emit('error', error);
    };
  }

  // Handle incoming messages
  handleIncomingMessage(data) {
    const { type, payload } = data;
    
    switch (type) {
      case 'leave-created':
        this.handleLeaveCreated(payload);
        break;
        
      case 'leave-updated':
        this.handleLeaveUpdated(payload);
        break;
        
      case 'leave-approved':
        this.handleLeaveApproved(payload);
        break;
        
      case 'leave-rejected':
        this.handleLeaveRejected(payload);
        break;
        
      case 'leave-deleted':
        this.handleLeaveDeleted(payload);
        break;
        
      case 'new-leave-application':
        this.handleNewLeaveApplication(payload);
        break;
        
      case 'attendance-checkin':
        this.handleAttendanceCheckIn(payload);
        break;
        
      case 'attendance-checkout':
        this.handleAttendanceCheckOut(payload);
        break;
        
      case 'task-updated':
        this.handleTaskUpdated(payload);
        break;
        
      case 'new-notification':
        this.handleNewNotification(payload);
        break;
        
      case 'pong':
        console.log('🏓 Pong received:', payload);
        break;
        
      default:
        console.log('Unknown WebSocket message type:', type, payload);
    }
    
    // Emit event for general listeners
    this.emit(type, payload);
  }

  // Leave-related handlers
  handleLeaveCreated(payload) {
    const user = store.getState().auth?.user;
    if (user && user._id === payload.employeeId) {
      toast.info('Your leave application has been submitted successfully');
    }
  }

  handleLeaveUpdated(payload) {
    const user = store.getState().auth?.user;
    if (user && user._id === payload.employeeId) {
      toast.info('Your leave application has been updated');
    }
  }

  handleLeaveApproved(payload) {
    const user = store.getState().auth?.user;
    if (user && user._id === payload.employeeId) {
      toast.success(`✅ Your leave request has been approved!`);
    }
  }

  handleLeaveRejected(payload) {
    const user = store.getState().auth?.user;
    if (user && user._id === payload.employeeId) {
      toast.error(`❌ Your leave request has been rejected: ${payload.rejectionReason || 'No reason provided'}`);
    }
  }

  handleLeaveDeleted(payload) {
    const user = store.getState().auth?.user;
    if (user && user._id === payload.employeeId) {
      toast.info('Your leave application has been deleted');
    }
  }

  handleNewLeaveApplication(payload) {
    const user = store.getState().auth?.user;
    if (user && (user.role === 'admin' || user.role === 'manager')) {
      toast.info(`📝 New leave application from ${payload.employeeName}`);
    }
  }

  // Attendance handlers
  handleAttendanceCheckIn(payload) {
    const user = store.getState().auth?.user;
    if (user && user._id === payload.userId) {
      toast.success('✅ Checked in successfully!');
    }
  }

  handleAttendanceCheckOut(payload) {
    const user = store.getState().auth?.user;
    if (user && user._id === payload.userId) {
      toast.success('🚪 Checked out successfully!');
    }
  }

  // Other handlers
  handleTaskUpdated(payload) {
    const user = store.getState().auth?.user;
    if (user && user._id === payload.assignedTo) {
      toast.info(`📋 Task updated: ${payload.title || 'Task'}`);
    }
  }

  handleNewNotification(payload) {
    toast.info(`🔔 ${payload.message || 'New notification'}`);
  }

  // Reconnection logic
  attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * this.reconnectAttempts;
      
      console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts}) in ${delay}ms...`);
      
      setTimeout(() => {
        console.log('Reconnecting now...');
        this.connect();
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
      this.emit('max-reconnect-attempts', {});
    }
  }

  // Send message to server
  send(message) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected, message not sent:', message);
      // Optionally queue messages for when connection is restored
    }
  }

  // Disconnect from server
  disconnect() {
    if (this.socket) {
      console.log('Disconnecting WebSocket...');
      this.socket.close(1000, 'Client disconnected');
      this.socket = null;
      this.connected = false;
    }
  }

  // Event emitter/listener pattern
  on(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event).push(callback);
    
    // Return unsubscribe function
    return () => {
      const listeners = this.eventListeners.get(event);
      if (listeners) {
        const index = listeners.indexOf(callback);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }
    };
  }

  emit(event, data) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => callback(data));
    }
  }

  // Leave-specific methods
  subscribeToLeaves() {
    const user = store.getState().auth?.user;
    if (user?._id) {
      this.send({
        type: 'join-leaves-room',
        userId: user._id
      });
    }
  }

  // Test connection
  ping() {
    this.send({
      type: 'ping',
      timestamp: Date.now()
    });
  }

  // Get connection status
  isConnected() {
    return this.connected && this.socket && this.socket.readyState === WebSocket.OPEN;
  }
}

// Create singleton instance
const webSocketService = new WebSocketService();

// Export with auto-initialization on app start
export const initWebSocket = () => {
  // Connect when token is available
  const token = localStorage.getItem('token');
  if (token) {
    setTimeout(() => {
      webSocketService.connect();
    }, 1000); // Delay to ensure auth state is loaded
  }
  
  // Listen for auth changes
  let previousToken = token;
  setInterval(() => {
    const currentToken = localStorage.getItem('token');
    if (currentToken !== previousToken) {
      previousToken = currentToken;
      if (currentToken) {
        webSocketService.connect();
      } else {
        webSocketService.disconnect();
      }
    }
  }, 1000);
  
  return webSocketService;
};

export default webSocketService;