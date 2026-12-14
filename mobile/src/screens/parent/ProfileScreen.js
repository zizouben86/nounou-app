import React, { useState, useEffect, useContext } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  ActivityIndicator, Alert, Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { AuthContext } from '../../context/AuthContext';
import api from '../../api/api';
import { colors } from '../../theme/colors';

export default function ParentProfileScreen({ navigation }) {
  const { user, logout, setUser } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const { data } = await api.get('/users/me');
      setForm({
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        phone: data.phone || '',
        address: data.parentProfile?.address || '',
        city: data.parentProfile?.city || '',
        postalCode: data.parentProfile?.postalCode || '',
      });
    } catch (err) {
      console.log("❌ Erreur chargement profil :", err.response?.data || err.message);
      Alert.alert('Erreur', 'Impossible de charger le profil');
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `https://nounou-app-production-0c7b24a4.up.railway.app${path}`;
  };

  const handleAvatarUpload = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return Alert.alert('Permission refusée', 'Autorisez l\'accès à la galerie.');
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (result.canceled) return;

    const file = result.assets[0];
    const fileExtension = file.uri.split('.').pop().toLowerCase();
    let mimeType = 'image/jpeg';
    if (fileExtension === 'png') mimeType = 'image/png';

    const formData = new FormData();
    formData.append('avatar', {
      uri: file.uri,
      name: `avatar.${fileExtension}`,
      type: mimeType,
    });

    setAvatarUploading(true);
    try {
      const response = await api.post('/users/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      setUser(prev => ({ ...prev, avatarUrl: response.data.avatarUrl }));
      Alert.alert('✅ Succès', 'Photo de profil mise à jour !');
      
    } catch (err) {
      console.log("❌ Erreur upload :", err.response?.data || err.message);
      Alert.alert('Erreur', err.response?.data?.message || 'Impossible d\'uploader la photo');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/users/me', form);
      Alert.alert('✅ Succès', 'Profil mis à jour !');
      
      // Mettre à jour le contexte
      setUser(prev => ({ ...prev, firstName: form.firstName, lastName: form.lastName }));
      
    } catch (err) {
      console.log("❌ Erreur sauvegarde :", err.response?.data || err.message);
      Alert.alert('Erreur', err.response?.data?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.coral} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header avec Avatar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleAvatarUpload} style={styles.avatarContainer}>
          {user?.avatarUrl ? (
            <Image
              source={{ uri: getImageUrl(user.avatarUrl) }}
              style={styles.avatar}
            />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Ionicons name="person" size={40} color={colors.coral} />
            </View>
          )}
          <View style={styles.cameraIcon}>
            <Ionicons name="camera" size={16} color="white" />
          </View>
          {avatarUploading && (
            <View style={styles.uploadingOverlay}>
              <ActivityIndicator color="white" />
            </View>
          )}
        </TouchableOpacity>
        <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Formulaire */}
      <View style={styles.card}>
        <Text style={styles.label}>Prénom</Text>
        <TextInput
          style={styles.input}
          value={form.firstName}
          onChangeText={(t) => setForm({ ...form, firstName: t })}
        />

        <Text style={styles.label}>Nom</Text>
        <TextInput
          style={styles.input}
          value={form.lastName}
          onChangeText={(t) => setForm({ ...form, lastName: t })}
        />

        <Text style={styles.label}>Téléphone</Text>
        <TextInput
          style={styles.input}
          value={form.phone}
          onChangeText={(t) => setForm({ ...form, phone: t })}
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>Adresse</Text>
        <TextInput
          style={styles.input}
          value={form.address}
          onChangeText={(t) => setForm({ ...form, address: t })}
        />

        <Text style={styles.label}>Ville</Text>
        <TextInput
          style={styles.input}
          value={form.city}
          onChangeText={(t) => setForm({ ...form, city: t })}
        />

        <Text style={styles.label}>Code postal</Text>
        <TextInput
          style={styles.input}
          value={form.postalCode}
          onChangeText={(t) => setForm({ ...form, postalCode: t })}
        />
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
        <Text style={styles.saveBtnText}>{saving ? 'Sauvegarde...' : '💾 Enregistrer'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Ionicons name="log-out-outline" size={20} color={colors.danger} />
        <Text style={styles.logoutText}>Déconnexion</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 20, paddingTop: 60, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: 24 },
  avatarContainer: { position: 'relative', marginBottom: 12 },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: colors.white },
  avatarPlaceholder: { backgroundColor: colors.coralLight, justifyContent: 'center', alignItems: 'center' },
  cameraIcon: {
    position: 'absolute', bottom: 0, right: 0, backgroundColor: colors.coral,
    width: 30, height: 30, borderRadius: 15, justifyContent: 'center',
    alignItems: 'center', borderWidth: 2, borderColor: colors.white,
  },
  uploadingOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 50,
    justifyContent: 'center', alignItems: 'center',
  },
  name: { fontSize: 20, fontWeight: '800', color: colors.text },
  email: { fontSize: 13, color: colors.gray, marginTop: 4 },
  card: {
    backgroundColor: colors.white, borderRadius: 16, padding: 16, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, elevation: 2,
  },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6, marginTop: 8 },
  input: {
    backgroundColor: colors.grayLight, borderRadius: 10, padding: 12,
    fontSize: 14, color: colors.text, marginBottom: 8,
  },
  saveBtn: {
    backgroundColor: colors.coral, padding: 16, borderRadius: 15,
    alignItems: 'center', marginTop: 8,
  },
  saveBtnText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    padding: 16, marginTop: 16,
  },
  logoutText: { color: colors.danger, fontWeight: '700', fontSize: 15, marginLeft: 6 },
});