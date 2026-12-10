import React, { useContext } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { AuthContext } from '../context/AuthContext';
import AuthStack from './AuthStack';
import ParentStack from './ParentStack'; // <-- On importe le Stack Parent
import NannyStack from './NannyStack';
import { colors } from '../theme/colors';

export default function AppNavigator() {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.cream }}>
        <ActivityIndicator size="large" color={colors.coral} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!user ? (
        <AuthStack />
      ) : user.role === 'PARENT' ? (
        <ParentStack /> // <-- On utilise ParentStack pour les parents
      ) : (
        <NannyStack />
      )}
    </NavigationContainer>
  );
}