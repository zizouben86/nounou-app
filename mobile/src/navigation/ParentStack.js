import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ParentTabs from './ParentTabs';
import NannyDetailsScreen from '../screens/parent/NannyDetailsScreen';
import PayBookingScreen from '../screens/parent/PayBookingScreen';
import ChatScreen from '../screens/ChatScreen';

const Stack = createNativeStackNavigator();

export default function ParentStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ParentTabs" component={ParentTabs} />
      <Stack.Screen name="NannyDetails" component={NannyDetailsScreen} />
      <Stack.Screen name="PayBooking" component={PayBookingScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
  );
}