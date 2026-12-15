import { io } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';

let socket;

export const getSocket = async () => {
  if (socket) return socket;
  
  const token = await AsyncStorage.getItem('token');
  if (!token) return null;
  
  socket = io('https://nounou-app-production-0c7b24a4.up.railway.app', {
    auth: { token },
    transports: ['websocket'],
  });
  
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};