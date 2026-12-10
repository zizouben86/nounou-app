import React, { useContext, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Image, Alert, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { AuthContext } from '../../context/AuthContext';
import api from '../../api/api';
import { colors } from '../../theme/colors';

export default function ProfileScreen() {
  const { user, logout } = useContext(AuthContext);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl);

  const handleAvatarUpload = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return Alert.alert('Permission requise', 'Autorisez l\'accès à la galerie');
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (result.canceled) return;

    const file = result.assets[0];
    const formData = new FormData();
    formData.append('avatar', {
      uri: file.uri,
      name: 'avatar.jpg',
      type: 'image/jpeg',
    });

    setAvatarUploading(true);
    try {
      const { data } = await api.post('/users/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setAvatarUrl(data.avatarUrl);
      Alert.alert('✅ Succès', 'Photo de profil mise à jour !');
    } catch (err) {
      Alert.alert('Erreur', 'Impossible d\'uploader la photo');
    } finally {
      setAvatarUploading(false);
    }
  };

  const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `https://nounou-app-production-0c7b24a4.up.railway.app${path}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleAvatarUpload} style={styles.avatarContainer}>
          {avatarUrl ? (
            <Image
              source={{ uri: getImageUrl(avatarUrl) }}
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
      </View>

      <Text style={styles.title}>Mon profil</Text>
      <Text style={styles.subtitle}>{user?.firstName} {user?.lastName}</Text>
      <Text style={styles.subtitle}>{user?.email}</Text>
      
      <TouchableOpacity style={styles.button} onPress={logout}>
        <Text style={styles.buttonText}>Déconnexion</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.cream },
  header: { marginBottom: 20 },
  avatarContainer: { position: 'relative' },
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
  title: { fontSize: 24, fontWeight: '700', color: colors.text, marginBottom: 20 },
  subtitle: { color: colors.gray, marginTop: 5 },
  button: { backgroundColor: colors.danger, borderRadius: 30, padding: 16, marginTop: 40, width: '80%', alignItems: 'center' },
  buttonText: { color: 'white', fontWeight: '700', fontSize: 16 },
});