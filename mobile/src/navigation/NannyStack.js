import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import NannyTabs from './NannyTabs';
import ChatScreen from '../screens/ChatScreen';

const Stack = createNativeStackNavigator();

export default function NannyStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="NannyTabs" component={NannyTabs} />
      <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
  );
}