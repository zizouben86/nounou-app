import React, { useState, useEffect, useContext } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, Alert, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';
import api from '../../api/api';
import { colors } from '../../theme/colors';

export default function RequestsScreen() {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const loadBookings = async () => {
    try {
      const { data } = await api.get('/bookings/me');
      // On filtre pour ne garder que les demandes en attente
      const pending = data.filter((b) => b.status === 'PENDING');
      setBookings(pending);
    } catch (err) {
      console.log(err);
      Alert.alert('Erreur', 'Impossible de charger les demandes');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadBookings();
  };

  const updateStatus = async (bookingId, status) => {
    setActionLoading(bookingId);
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status });
      // Retirer la demande de la liste
      setBookings(bookings.filter((b) => b.id !== bookingId));
      Alert.alert('Succès', status === 'CONFIRMED' ? 'Réservation acceptée !' : 'Réservation refusée.');
    } catch (err) {
      Alert.alert('Erreur', err.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally {
      setActionLoading(null);
    }
  };

  const renderItem = ({ item }) => {
    const parentName = `${item.parent?.user?.firstName || 'Parent'} ${item.parent?.user?.lastName || ''}`;
    const startDate = new Date(item.startDate).toLocaleDateString('fr-FR');
    const endDate = new Date(item.endDate).toLocaleDateString('fr-FR');

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={24} color={colors.coral} />
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.parentName}>{parentName}</Text>
            <Text style={styles.dateText}>Du {startDate} au {endDate}</Text>
          </View>
          <View style={styles.priceTag}>
            <Text style={styles.priceText}>{item.totalPrice.toFixed(0)} F</Text>
          </View>
        </View>

        {item.notes && (
          <View style={styles.notesContainer}>
            <Text style={styles.notesText}>💬 {item.notes}</Text>
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.rejectBtn]}
            onPress={() => updateStatus(item.id, 'CANCELLED')}
            disabled={actionLoading === item.id}
          >
            <Text style={styles.rejectText}>Refuser</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.acceptBtn]}
            onPress={() => updateStatus(item.id, 'CONFIRMED')}
            disabled={actionLoading === item.id}
          >
            <Text style={styles.acceptText}>
              {actionLoading === item.id ? '...' : 'Accepter'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.mint} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Demandes reçues</Text>
        <Text style={styles.subtitle}>{bookings.length} demande(s) en attente</Text>
      </View>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="mail-open-outline" size={60} color={colors.grayLight} />
            <Text style={styles.emptyTitle}>Aucune demande</Text>
            <Text style={styles.emptyText}>Vous n'avez pas de nouvelles demandes pour le moment.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.cream },
  header: { padding: 20, paddingTop: 60, paddingBottom: 10 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 14, color: colors.gray, marginTop: 4 },
  listContent: { padding: 20, paddingBottom: 40 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: {
    width: 45, height: 45, borderRadius: 15,
    backgroundColor: colors.coralLight, justifyContent: 'center', alignItems: 'center',
  },
  headerInfo: { flex: 1, marginLeft: 12 },
  parentName: { fontSize: 16, fontWeight: '700', color: colors.text },
  dateText: { fontSize: 13, color: colors.gray, marginTop: 2 },
  priceTag: { backgroundColor: colors.mint + '20', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  priceText: { fontSize: 14, fontWeight: '800', color: colors.mintDark },
  notesContainer: { backgroundColor: colors.grayLight, padding: 10, borderRadius: 10, marginBottom: 12 },
  notesText: { fontSize: 13, color: colors.gray, fontStyle: 'italic' },
  actions: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, padding: 12, borderRadius: 12, alignItems: 'center' },
  rejectBtn: { backgroundColor: colors.grayLight },
  rejectText: { color: colors.danger, fontWeight: '600' },
  acceptBtn: { backgroundColor: colors.mint },
  acceptText: { color: colors.white, fontWeight: '700' },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginTop: 16 },
  emptyText: { fontSize: 14, color: colors.gray, textAlign: 'center', marginTop: 8, paddingHorizontal: 40 },
});