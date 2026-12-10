import React, { useState, useEffect, useContext } from 'react';
import {
  View, Text, StyleSheet, TextInput, FlatList,
  TouchableOpacity, ActivityIndicator, Alert, Keyboard
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';
import api from '../../api/api';
import NannyCard from '../../components/NannyCard';
import { colors } from '../../theme/colors';

export default function HomeScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [nannies, setNannies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [city, setCity] = useState('');

  useEffect(() => {
    loadNannies();
  }, []);

  const loadNannies = async (searchCity = '') => {
    try {
      setLoading(true);
      const params = {};
      if (searchCity) params.city = searchCity;
      
      const { data } = await api.get('/nannies', { params });
      setNannies(data);
    } catch (err) {
      console.log('Erreur chargement nounous:', err);
      Alert.alert('Erreur', 'Impossible de charger les nounous');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSearch = () => {
    Keyboard.dismiss();
    loadNannies(city);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadNannies(city);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.welcomeRow}>
        <View>
          <Text style={styles.greeting}>Bonjour {user?.firstName || 'Parent'} 👋</Text>
          <Text style={styles.subGreeting}>Trouvez la nounou idéale près de chez vous.</Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={colors.gray} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher par ville (ex: Douala)"
            placeholderTextColor={colors.gray}
            value={city}
            onChangeText={setCity}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity style={styles.filterBtn} onPress={handleSearch}>
          <Ionicons name="options-outline" size={22} color={colors.coral} />
        </TouchableOpacity>
      </View>

      <View style={styles.resultsHeader}>
        <Text style={styles.sectionTitle}>
          {nannies.length > 0 ? 'Nounous disponibles' : 'Aucun résultat'}
        </Text>
        <Text style={styles.resultCount}>{nannies.length} trouvée(s)</Text>
      </View>
    </View>
  );

  const renderEmpty = () => {
    if (loading) return null;
    return (
      <View style={styles.emptyState}>
        <Ionicons name="search-outline" size={60} color={colors.grayLight} />
        <Text style={styles.emptyTitle}>Aucune nounou trouvée</Text>
        <Text style={styles.emptyText}>Essayez de modifier votre recherche ou votre ville.</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={nannies}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <NannyCard 
            nanny={item} 
            onPress={() => navigation.navigate('NannyDetails', { nannyId: item.id })} 
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={onRefresh}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  listContent: {
    padding: 20,
    paddingTop: 60, // Pour compenser la barre de statut
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
  },
  welcomeRow: {
    marginBottom: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
  },
  subGreeting: {
    fontSize: 14,
    color: colors.gray,
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  filterBtn: {
    width: 50,
    height: 50,
    backgroundColor: colors.white,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  resultCount: {
    fontSize: 13,
    color: colors.gray,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: colors.gray,
    textAlign: 'center',
    marginTop: 8,
  },
});