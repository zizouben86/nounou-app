import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ActivityIndicator, Alert, ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/api';
import { colors } from '../../theme/colors';

export default function PayBookingScreen({ route, navigation }) {
  const { bookingId, amount } = route.params;
  const [phone, setPhone] = useState('');
  const [operator, setOperator] = useState(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('form'); // form | pending | success

  useEffect(() => {
    // Détection automatique de l'opérateur
    const cleaned = phone.replace(/\D/g, '');
    if (/^(237)?(67|68|650|651|652|653|654)/.test(cleaned)) setOperator('MTN');
    else if (/^(237)?(69|655|656|657|658|659)/.test(cleaned)) setOperator('ORANGE');
    else setOperator(null);
  }, [phone]);

  const handlePay = async () => {
    if (!operator) return Alert.alert('Erreur', 'Numéro Mobile Money invalide');
    setLoading(true);

    try {
      const { data } = await api.post('/payments/campay/initiate', {
        bookingId,
        phoneNumber: phone,
      });
      
      setStep('pending');
      
      // Simulation d'attente (dans la réalité, on utiliserait du polling)
      setTimeout(() => {
        setStep('success');
      }, 5000);

    } catch (err) {
      Alert.alert('Erreur', err.response?.data?.message || 'Erreur lors du paiement');
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = () => {
    navigation.navigate('ParentTabs', { screen: 'Réservations' });
  };

  if (step === 'pending') {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.mint} />
        <Text style={styles.pendingTitle}>Confirmez sur votre téléphone</Text>
        <Text style={styles.pendingText}>Une notification a été envoyée au {phone}</Text>
        <Text style={styles.pendingSubtext}>Composez *126# ou *144# et validez</Text>
      </View>
    );
  }

  if (step === 'success') {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="checkmark-circle" size={80} color={colors.mint} />
        <Text style={styles.successTitle}>Paiement confirmé !</Text>
        <Text style={styles.successText}>Votre réservation est maintenant sécurisée.</Text>
        <TouchableOpacity style={styles.doneBtn} onPress={handleSuccess}>
          <Text style={styles.doneBtnText}>Voir mes réservations</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Paiement</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.amountCard}>
        <Text style={styles.amountLabel}>Montant à payer</Text>
        <Text style={styles.amountValue}>{amount.toFixed(0)} <Text style={styles.currency}>FCFA</Text></Text>
      </View>

      <View style={styles.formSection}>
        <Text style={styles.label}>Numéro Mobile Money</Text>
        <TextInput
          style={styles.input}
          placeholder="237 6XX XXX XXX"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />
        
        {operator && (
          <View style={styles.operatorBadge}>
            <Text style={styles.operatorText}>
              {operator === 'MTN' ? '🟡 MTN Mobile Money' : '🟠 Orange Money'} détecté
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.payBtn, !operator && styles.payBtnDisabled]}
          onPress={handlePay}
          disabled={!operator || loading}
        >
          {loading ? <ActivityIndicator color={colors.white} /> : (
            <Text style={styles.payBtnText}>Payer {amount.toFixed(0)} FCFA</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.cream, padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: 60 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  amountCard: { backgroundColor: colors.white, margin: 20, padding: 30, borderRadius: 20, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  amountLabel: { fontSize: 14, color: colors.gray, marginBottom: 10 },
  amountValue: { fontSize: 40, fontWeight: '800', color: colors.coral },
  currency: { fontSize: 20 },
  formSection: { paddingHorizontal: 20 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 8 },
  input: { backgroundColor: colors.white, borderRadius: 15, padding: 16, fontSize: 16, borderWidth: 1, borderColor: colors.grayLight, marginBottom: 12 },
  operatorBadge: { backgroundColor: colors.mint + '20', padding: 12, borderRadius: 10, marginBottom: 20, alignItems: 'center' },
  operatorText: { fontSize: 13, fontWeight: '600', color: colors.mintDark },
  payBtn: { backgroundColor: colors.coral, padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  payBtnDisabled: { backgroundColor: colors.gray },
  payBtnText: { color: colors.white, fontSize: 16, fontWeight: '700' },
  pendingTitle: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 20, textAlign: 'center' },
  pendingText: { fontSize: 14, color: colors.gray, marginTop: 10, textAlign: 'center' },
  pendingSubtext: { fontSize: 12, color: colors.gray, marginTop: 20, fontStyle: 'italic' },
  successTitle: { fontSize: 24, fontWeight: '800', color: colors.mintDark, marginTop: 20 },
  successText: { fontSize: 14, color: colors.gray, marginTop: 10, textAlign: 'center' },
  doneBtn: { backgroundColor: colors.mint, padding: 16, borderRadius: 15, marginTop: 30, width: '100%', alignItems: 'center' },
  doneBtnText: { color: colors.white, fontWeight: '700', fontSize: 16 },
});