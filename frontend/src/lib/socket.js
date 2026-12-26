let socket = null;
// Bumped on disconnect, so a connect that was still loading the library is dropped.
let generation = 0;

function socketUrl() {
  const explicit = import.meta.env.VITE_SOCKET_URL;
  if (explicit) return explicit;
  return window.location.origin; // proxied to the API in dev
}

/**
 * Connect the socket. Auth is the Better Auth session cookie, sent
 * automatically via withCredentials — no token needed.
 */
export async function connectSocket(forceReconnect = false) {
  const started = generation;
  // Only signed-in users need it, so it is not part of the first download.
  const { io } = await import('socket.io-client');
  if (started !== generation) return null;

  if (forceReconnect && socket) {
    socket.disconnect();
    socket = null;
  }

  if (socket?.connected) return socket;
  if (socket) {
    socket.connect();
    return socket;
  }

  socket = io(socketUrl(), {
    autoConnect: true,
    withCredentials: true,
    transports: ['websocket', 'polling'],
  });

  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  generation += 1;
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
