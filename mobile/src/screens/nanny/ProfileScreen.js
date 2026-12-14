import React, { useState, useEffect, useContext } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  ActivityIndicator, Alert, Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { AuthContext } from '../../context/AuthContext';
import api from '../../api/api';
import { colors } from '../../theme/colors';

export default function NannyProfileScreen({ navigation }) {
  const { user, logout, setUser } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [form, setForm] = useState({
    bio: '',
    hourlyRate: '',
    experienceYears: '',
    city: '',
    languages: [],
    certifications: [],
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const { data } = await api.get('/nannies/me');
      setProfile(data);
      setForm({
        bio: data.bio || '',
        hourlyRate: data.hourlyRate?.toString() || '',
        experienceYears: data.experienceYears?.toString() || '',
        city: data.city || '',
        languages: data.languages || [],
        certifications: data.certifications || [],
      });
    } catch (err) {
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
    console.log("📸 Fichier sélectionné :", file.uri);

    // Détection du type MIME
    const fileExtension = file.uri.split('.').pop().toLowerCase();
    let mimeType = 'image/jpeg';
    if (fileExtension === 'png') mimeType = 'image/png';
    else if (fileExtension === 'webp') mimeType = 'image/webp';

    const formData = new FormData();
    formData.append('avatar', {
      uri: file.uri,
      name: `avatar.${fileExtension}`,
      type: mimeType,
    });

    setAvatarUploading(true);
    try {
      console.log("📤 Envoi de la photo vers /users/me/avatar...");
      const response = await api.post('/users/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      });
      
      console.log("✅ Succès :", response.data);
      setProfile(prev => ({ ...prev, avatarUrl: response.data.avatarUrl }));
      setUser(prev => ({ ...prev, avatarUrl: response.data.avatarUrl }));
      Alert.alert('✅ Succès', 'Photo de profil mise à jour !');
      loadProfile();
      
    } catch (err) {
      console.log("❌ Erreur upload :", err.message);
      if (err.response) {
        console.log("❌ Status :", err.response.status);
        console.log("❌ Data :", err.response.data);
      }
      Alert.alert('Erreur', err.response?.data?.message || err.message || 'Impossible d\'uploader la photo');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/nannies/me', {
        ...form,
        hourlyRate: parseFloat(form.hourlyRate) || 0,
        experienceYears: parseInt(form.experienceYears) || 0,
      });
      Alert.alert('✅ Succès', 'Profil mis à jour !');
      loadProfile();
    } catch (err) {
      Alert.alert('Erreur', err.response?.data?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const pickDocument = async (fieldName) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      const formData = new FormData();
      formData.append(fieldName, {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || 'application/pdf',
      });

      setUploading(fieldName);
      await api.post('/nannies/me/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('✅ Succès', 'Document envoyé !');
      loadProfile();
    } catch (err) {
      Alert.alert('Erreur', err.response?.data?.message || 'Erreur lors de l\'envoi');
    } finally {
      setUploading(null);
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
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleAvatarUpload} style={styles.avatarContainer}>
          {profile?.avatarUrl || user?.avatarUrl ? (
            <Image
              source={{ uri: getImageUrl(profile?.avatarUrl || user?.avatarUrl) }}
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
        {profile?.verificationStatus === 'VERIFIED' && (
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={16} color={colors.mintDark} />
            <Text style={styles.verifiedText}>Profil vérifié</Text>
          </View>
        )}
        {profile?.verificationStatus === 'PENDING' && (
          <View style={styles.pendingBadge}>
            <Ionicons name="time" size={16} color={colors.sun} />
            <Text style={styles.pendingText}>En attente de vérification</Text>
          </View>
        )}
      </View>

      {/* Bio */}
      <View style={styles.card}>
        <Text style={styles.label}>À propos de moi</Text>
        <TextInput
          style={styles.textarea}
          multiline
          value={form.bio}
          onChangeText={(t) => setForm({ ...form, bio: t })}
          placeholder="Décrivez votre expérience, votre approche..."
        />
      </View>

      {/* Tarif & Expérience */}
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.halfInput}>
            <Text style={styles.label}>Tarif horaire (FCFA)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={form.hourlyRate}
              onChangeText={(t) => setForm({ ...form, hourlyRate: t })}
            />
          </View>
          <View style={styles.halfInput}>
            <Text style={styles.label}>Expérience (ans)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={form.experienceYears}
              onChangeText={(t) => setForm({ ...form, experienceYears: t })}
            />
          </View>
        </View>
        <Text style={styles.label}>Ville</Text>
        <TextInput
          style={styles.input}
          value={form.city}
          onChangeText={(t) => setForm({ ...form, city: t })}
          placeholder="Ex: Douala"
        />
      </View>

      {/* Documents KYC */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>🛡️ Documents de vérification</Text>

        {/* CNI */}
        <View style={styles.docRow}>
          <View style={styles.docInfo}>
            <Text style={styles.docLabel}>Pièce d'identité (CNI)</Text>
            <Text style={styles.docStatus}>
              {profile?.idCardUrl ? '✅ Fournie' : '❌ Manquante'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.uploadBtn}
            onPress={() => pickDocument('idCard')}
            disabled={uploading === 'idCard'}
          >
            <Text style={styles.uploadBtnText}>
              {uploading === 'idCard' ? '...' : profile?.idCardUrl ? 'Remplacer' : 'Uploader'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Casier judiciaire */}
        <View style={styles.docRow}>
          <View style={styles.docInfo}>
            <Text style={styles.docLabel}>Casier judiciaire</Text>
            <Text style={styles.docStatus}>
              {profile?.criminalRecordUrl ? '✅ Fourni' : '❌ Manquant'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.uploadBtn}
            onPress={() => pickDocument('criminalRecord')}
            disabled={uploading === 'criminalRecord'}
          >
            <Text style={styles.uploadBtnText}>
              {uploading === 'criminalRecord' ? '...' : profile?.criminalRecordUrl ? 'Remplacer' : 'Uploader'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Diplôme */}
        <View style={styles.docRow}>
          <View style={styles.docInfo}>
            <Text style={styles.docLabel}>Diplôme (optionnel)</Text>
            <Text style={styles.docStatus}>
              {profile?.diplomaUrl ? '✅ Fourni' : '⏳ Non fourni'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.uploadBtn}
            onPress={() => pickDocument('diploma')}
            disabled={uploading === 'diploma'}
          >
            <Text style={styles.uploadBtnText}>
              {uploading === 'diploma' ? '...' : profile?.diplomaUrl ? 'Remplacer' : 'Uploader'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Bouton Enregistrer */}
      <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
        <Text style={styles.saveBtnText}>{saving ? 'Sauvegarde...' : '💾 Enregistrer'}</Text>
      </TouchableOpacity>

      {/* Bouton Déconnexion */}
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
  verifiedBadge: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.mint + '20',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginTop: 10,
  },
  verifiedText: { fontSize: 12, fontWeight: '700', color: colors.mintDark, marginLeft: 4 },
  pendingBadge: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.sun + '20',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginTop: 10,
  },
  pendingText: { fontSize: 12, fontWeight: '700', color: colors.sun, marginLeft: 4 },
  card: {
    backgroundColor: colors.white, borderRadius: 16, padding: 16, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, elevation: 2,
  },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6, marginTop: 8 },
  input: {
    backgroundColor: colors.grayLight, borderRadius: 10, padding: 12,
    fontSize: 14, color: colors.text, marginBottom: 8,
  },
  textarea: {
    backgroundColor: colors.grayLight, borderRadius: 10, padding: 12,
    fontSize: 14, color: colors.text, minHeight: 80, textAlignVertical: 'top',
  },
  row: { flexDirection: 'row', gap: 10 },
  halfInput: { flex: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 16 },
  docRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.grayLight,
  },
  docInfo: { flex: 1 },
  docLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  docStatus: { fontSize: 12, color: colors.gray, marginTop: 2 },
  uploadBtn: {
    backgroundColor: colors.coralLight, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10,
  },
  uploadBtnText: { fontSize: 12, fontWeight: '700', color: colors.coralDark },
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