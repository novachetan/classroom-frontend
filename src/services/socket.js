import { io } from 'socket.io-client';

let socket = null;

/**
 * Resolve the Socket.IO server base URL without hardcoding.
 * Prefers VITE_SOCKET_URL, falls back to stripping '/api' from VITE_API_URL,
 * or defaults to the current browser origin.
 */
const getSocketUrl = () => {
  if (import.meta.env.VITE_SOCKET_URL) {
    return import.meta.env.VITE_SOCKET_URL;
  }
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '');
  }
  return typeof window !== 'undefined' ? window.location.origin : '';
};

/**
 * Returns the active socket instance without automatically connecting.
 */
export const getSocket = () => socket;

/**
 * Connect to the Socket.IO server or return the active singleton connection.
 * Includes credentials for HttpOnly cookie verification and guards against
 * repeated infinite reconnect loops on authentication errors.
 */
export const connectSocket = () => {
  if (socket && (socket.connected || socket.active)) {
    return socket;
  }

  if (socket && !socket.connected) {
    socket.connect();
    return socket;
  }

  const socketUrl = getSocketUrl();

  socket = io(socketUrl, {
    withCredentials: true,
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });

  socket.on('connect_error', (error) => {
    const errorMsg = (error?.message || '').toLowerCase();
    // Guard against infinite reconnect loops if cookies/tokens are missing or unauthorized
    if (
      errorMsg.includes('unauthorized') ||
      errorMsg.includes('authentication') ||
      errorMsg.includes('access token') ||
      errorMsg.includes('forbidden')
    ) {
      console.warn('Socket authentication failed:', error.message);
      // Stop reconnection attempts when credentials are rejected
      socket.disconnect();
    }
  });

  socket.on('disconnect', (reason) => {
    // If the server forcibly disconnected the socket (e.g., auth failure), do not auto-reconnect
    if (reason === 'io server disconnect') {
      socket.disconnect();
    }
  });

  return socket;
};

/**
 * Disconnects and cleans up the active socket connection.
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
};

export default {
  connectSocket,
  getSocket,
  disconnectSocket,
};

