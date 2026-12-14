import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, ActivityIndicator, Alert, Modal, TextInput
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/api';
import { colors } from '../../theme/colors';

export default function NannyDetailsScreen({ route, navigation }) {
  const { nannyId } = route.params;
  const [nanny, setNanny] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [bookingData, setBookingData] = useState({ startDate: '', endDate: '', notes: '' });
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    api.get(`/nannies/${nannyId}`)
      .then(({ data }) => setNanny(data))
      .catch(() => Alert.alert('Erreur', 'Impossible de charger le profil'))
      .finally(() => setLoading(false));
  }, [nannyId]);

  const handleBooking = async () => {
    if (!bookingData.startDate || !bookingData.endDate) {
      return Alert.alert('Erreur', 'Veuillez remplir les dates');
    }
    setBookingLoading(true);
    try {
      await api.post('/bookings', {
        nannyId: nanny.id,
        startDate: new Date(bookingData.startDate).toISOString(),
        endDate: new Date(bookingData.endDate).toISOString(),
        type: 'DAILY',
        notes: bookingData.notes,
      });
      setModalVisible(false);
      Alert.alert('✅ Demande envoyée !', 'La nounou doit accepter avant que vous puissiez payer.');
      navigation.navigate('ParentTabs', { screen: 'Réservations' });
    } catch (err) {
      Alert.alert('Erreur', err.response?.data?.message || 'Erreur lors de la réservation');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading || !nanny) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.coral} />
      </View>
    );
  }

  return (
    <>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </TouchableOpacity>
        </View>

        {/* Profil */}
        <View style={styles.profileCard}>
          <Image
            source={{ uri: nanny.user.avatarUrl || 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200&auto=format&fit=crop&q=80' }}
            style={styles.avatar}
          />
          <Text style={styles.name}>{nanny.user.firstName} {nanny.user.lastName}</Text>
          <View style={styles.locationRow}>
            <Ionicons name="location" size={16} color={colors.gray} />
            <Text style={styles.location}>{nanny.city}</Text>
          </View>
          
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{nanny.ratingAvg > 0 ? nanny.ratingAvg.toFixed(1) : '-'}</Text>
              <Text style={styles.statLabel}>Note</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{nanny.experienceYears}</Text>
              <Text style={styles.statLabel}>Ans exp.</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{nanny.hourlyRate}</Text>
              <Text style={styles.statLabel}>FCFA/h</Text>
            </View>
          </View>
        </View>

        {/* Bio */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>À propos</Text>
          <Text style={styles.bio}>{nanny.bio || 'Aucune description fournie.'}</Text>
        </View>

        {/* Langues */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Langues parlées</Text>
          <View style={styles.tagsRow}>
            {nanny.languages && nanny.languages.length > 0 ? (
              nanny.languages.map((l, i) => (
                <View key={i} style={styles.tag}>
                  <Text style={styles.tagText}>{l}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>Non renseignées</Text>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Bouton Réserver */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.bookButton} onPress={() => setModalVisible(true)}>
          <Text style={styles.bookButtonText}>📅 Réserver maintenant</Text>
        </TouchableOpacity>
      </View>

      {/* Modal Réservation */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Réserver {nanny.user.firstName}</Text>
            
            <Text style={styles.label}>Date de début</Text>
            <TextInput
              style={styles.input}
              placeholder="2026-11-20T08:00:00"
              value={bookingData.startDate}
              onChangeText={(t) => setBookingData({ ...bookingData, startDate: t })}
            />

            <Text style={styles.label}>Date de fin</Text>
            <TextInput
              style={styles.input}
              placeholder="2026-11-20T17:00:00"
              value={bookingData.endDate}
              onChangeText={(t) => setBookingData({ ...bookingData, endDate: t })}
            />

            <Text style={styles.label}>Notes (optionnel)</Text>
            <TextInput
              style={[styles.input, { height: 80 }]}
              multiline
              placeholder="Allergies, besoins spécifiques..."
              value={bookingData.notes}
              onChangeText={(t) => setBookingData({ ...bookingData, notes: t })}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={handleBooking} disabled={bookingLoading}>
                <Text style={styles.confirmBtnText}>{bookingLoading ? '...' : 'Envoyer'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.cream },
  header: { height: 120, backgroundColor: colors.coral, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  backBtn: { position: 'absolute', top: 50, left: 20, padding: 8 },
  profileCard: { backgroundColor: colors.white, marginHorizontal: 20, marginTop: -50, borderRadius: 20, padding: 20, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  avatar: { width: 100, height: 100, borderRadius: 50, marginBottom: 12, borderWidth: 4, borderColor: colors.white, marginTop: -50 },
  name: { fontSize: 22, fontWeight: '800', color: colors.text },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  location: { fontSize: 14, color: colors.gray, marginLeft: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginTop: 20, borderTopWidth: 1, borderTopColor: colors.grayLight, paddingTop: 16 },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '800', color: colors.coral },
  statLabel: { fontSize: 12, color: colors.gray, marginTop: 2 },
  section: { backgroundColor: colors.white, marginHorizontal: 20, marginTop: 16, borderRadius: 20, padding: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 10 },
  bio: { fontSize: 14, color: colors.gray, lineHeight: 22 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { backgroundColor: colors.coralLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  tagText: { fontSize: 12, color: colors.coralDark, fontWeight: '600' },
  emptyText: { fontSize: 13, color: colors.gray, fontStyle: 'italic' },
  footer: { padding: 20, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.grayLight },
  bookButton: { backgroundColor: colors.coral, padding: 16, borderRadius: 15, alignItems: 'center' },
  bookButtonText: { color: colors.white, fontSize: 16, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 30 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: colors.text, marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 6 },
  input: { backgroundColor: colors.grayLight, borderRadius: 12, padding: 12, fontSize: 14, marginBottom: 12, color: colors.text },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  cancelBtn: { flex: 1, padding: 15, borderRadius: 12, backgroundColor: colors.grayLight, alignItems: 'center' },
  cancelBtnText: { color: colors.gray, fontWeight: '600' },
  confirmBtn: { flex: 1, padding: 15, borderRadius: 12, backgroundColor: colors.coral, alignItems: 'center' },
  confirmBtnText: { color: colors.white, fontWeight: '700' },
});