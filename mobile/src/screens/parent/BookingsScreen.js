import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/api';
import { colors } from '../../theme/colors';

export default function BookingsScreen({ navigation }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadBookings();
    });
    return unsubscribe;
  }, [navigation]);

  const loadBookings = async () => {
    try {
      const { data } = await api.get('/bookings/me');
      setBookings(data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusInfo = (b) => {
    if (b.status === 'PENDING') return { label: 'En attente', color: colors.sun };
    if (b.status === 'CONFIRMED' && b.paymentStatus !== 'SUCCESS') return { label: 'À payer', color: colors.coral };
    if (b.paymentStatus === 'SUCCESS') return { label: 'Payée', color: colors.mint };
    if (b.status === 'COMPLETED') return { label: 'Terminée', color: colors.gray };
    if (b.status === 'CANCELLED') return { label: 'Annulée', color: colors.danger };
    return { label: b.status, color: colors.gray };
  };

  const renderItem = ({ item }) => {
    const status = getStatusInfo(item);
    const canPay = item.status === 'CONFIRMED' && item.paymentStatus !== 'SUCCESS';
    const nannyName = `${item.nanny?.user?.firstName || 'Nounou'} ${item.nanny?.user?.lastName || ''}`;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.nannyName}>{nannyName}</Text>
          <View style={[styles.badge, { backgroundColor: status.color + '20' }]}>
            <Text style={[styles.badgeText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>
        <Text style={styles.dateText}>
          Du {new Date(item.startDate).toLocaleDateString('fr-FR')} au {new Date(item.endDate).toLocaleDateString('fr-FR')}
        </Text>
        <View style={styles.cardFooter}>
          <Text style={styles.price}>{item.totalPrice.toFixed(0)} FCFA</Text>
          {canPay && (
            <TouchableOpacity
              style={styles.payBtn}
              onPress={() => navigation.navigate('PayBooking', { bookingId: item.id, amount: item.totalPrice })}
            >
              <Text style={styles.payBtnText}>Payer</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.coral} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mes réservations</Text>
      </View>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={60} color={colors.grayLight} />
            <Text style={styles.emptyText}>Aucune réservation</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, paddingTop: 60 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text },
  listContent: { padding: 20 },
  card: { backgroundColor: colors.white, borderRadius: 20, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  nannyName: { fontSize: 16, fontWeight: '700', color: colors.text },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  dateText: { fontSize: 13, color: colors.gray, marginBottom: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.grayLight, paddingTop: 12 },
  price: { fontSize: 18, fontWeight: '800', color: colors.coral },
  payBtn: { backgroundColor: colors.coral, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 12 },
  payBtnText: { color: colors.white, fontWeight: '700', fontSize: 13 },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { fontSize: 16, color: colors.gray, marginTop: 10 },
});