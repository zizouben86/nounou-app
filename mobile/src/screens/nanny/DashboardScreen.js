import React, { useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { colors } from '../../theme/colors';

export default function DashboardScreen() {
  const { user } = useContext(AuthContext);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bonjour {user?.firstName} 👋</Text>
      <Text style={styles.subtitle}>Vos réservations à venir ici</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.cream },
  title: { fontSize: 24, fontWeight: '700', color: colors.text },
  subtitle: { color: colors.gray, marginTop: 10 },
});