import React, { useState, useContext } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert, ScrollView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthContext } from '../context/AuthContext';
import { colors } from '../theme/colors';

export default function RegisterScreen({ navigation }) {
  const { register } = useContext(AuthContext);
  const [role, setRole] = useState('PARENT');
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '', city: 'Douala',
  });
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!form.firstName || !form.lastName || !form.email || !form.password) {
      return Alert.alert('Erreur', 'Veuillez remplir tous les champs');
    }
    if (form.password.length < 8) {
      return Alert.alert('Erreur', 'Le mot de passe doit faire au moins 8 caractères');
    }
    setLoading(true);
    try {
      await register({ ...form, role });
    } catch (err) {
      Alert.alert('Erreur', err.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <LinearGradient colors={[colors.cream, colors.coralLight]} style={styles.gradient}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.logo}>🍼</Text>
            <Text style={styles.title}>Créer un compte</Text>

            <View style={styles.roleRow}>
              {['PARENT', 'NANNY'].map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[styles.roleBtn, role === r && styles.roleBtnActive]}
                  onPress={() => setRole(r)}
                >
                  <Text style={[styles.roleText, role === r && styles.roleTextActive]}>
                    {r === 'PARENT' ? '👨‍👩‍👧 Parent' : '👩‍🍼 Nounou'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.input}
              placeholder="Prénom"
              value={form.firstName}
              onChangeText={(t) => setForm({ ...form, firstName: t })}
            />
            <TextInput
              style={styles.input}
              placeholder="Nom"
              value={form.lastName}
              onChangeText={(t) => setForm({ ...form, lastName: t })}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={form.email}
              onChangeText={(t) => setForm({ ...form, email: t })}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <TextInput
              style={styles.input}
              placeholder="Mot de passe (min 8)"
              value={form.password}
              onChangeText={(t) => setForm({ ...form, password: t })}
              secureTextEntry
            />
            <TextInput
              style={styles.input}
              placeholder="Ville (ex: Douala)"
              value={form.city}
              onChangeText={(t) => setForm({ ...form, city: t })}
            />

            <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
              {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>Créer mon compte</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.link}>
                Déjà inscrit ? <Text style={styles.linkBold}>Se connecter</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1 },
  scroll: { padding: 20, justifyContent: 'center', flexGrow: 1 },
  card: {
    backgroundColor: colors.white, borderRadius: 30, padding: 30,
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1, shadowRadius: 20, elevation: 10,
  },
  logo: { fontSize: 50, textAlign: 'center', marginBottom: 10 },
  title: { fontSize: 24, fontWeight: '800', textAlign: 'center', color: colors.coral, marginBottom: 20 },
  roleRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  roleBtn: {
    flex: 1, padding: 12, borderRadius: 15, borderWidth: 2,
    borderColor: colors.grayLight, alignItems: 'center',
  },
  roleBtnActive: { borderColor: colors.coral, backgroundColor: colors.coralLight },
  roleText: { fontSize: 14, color: colors.gray, fontWeight: '600' },
  roleTextActive: { color: colors.coralDark },
  input: {
    backgroundColor: colors.grayLight, borderRadius: 15, padding: 15,
    fontSize: 15, marginBottom: 12, color: colors.text,
  },
  button: {
    backgroundColor: colors.coral, borderRadius: 30, padding: 16,
    alignItems: 'center', marginTop: 10, marginBottom: 20,
  },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: '700' },
  link: { textAlign: 'center', color: colors.gray, fontSize: 14 },
  linkBold: { color: colors.coral, fontWeight: '700' },
});