import { collection, GeoPoint, getDocs } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import 'react-native-get-random-values';
import { SafeAreaView } from 'react-native-safe-area-context';
import { db } from '../api/firebase';

const Garden = () => {
  const [observations, setObservations] = useState([]);

  const deepNormalize = (val) => {
    if (val?.toDate) return val.toDate().toISOString();      // Firestore Timestamp
    if (val instanceof GeoPoint) return { lat: val.latitude, lng: val.longitude }; // GeoPoint
    if (Array.isArray(val)) return val.map(deepNormalize);
    if (val && typeof val === 'object') {
      const out = {};
      for (const [k, v] of Object.entries(val)) out[k] = deepNormalize(v);
      return out;
    }
    return val;
  };

  useEffect(() => {
    const getObservations = async () => {
      const snap = await getDocs(collection(db, 'user_observations'));
      const data = snap.docs.map((doc) => ({
        id: doc.id,
        ...deepNormalize(doc.data()),
      }));
      console.log('Fetched Observations:', data);
      setObservations(data);
    };

    getObservations();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#EEE7D0' }}>
      <ScrollView contentContainerStyle={styles.container}>
        {observations.length === 0 ? (
          <Text style={styles.muted}>No observations yet.</Text>
        ) : (
          observations.map((o) => {
            const first = Array.isArray(o.observations) ? o.observations[0] : o.observations;
            const commonName = first?.name ?? 'Unnamed plant';

            return (
              <View key={o.id} style={styles.row}>
                <Text style={styles.title}>Name: {commonName}</Text>

                {o.photoCoords?.lat != null && o.photoCoords?.lng != null && (
                  <Text style={styles.muted}>
                    Latitude: {o.photoCoords.lat.toFixed(5)}, Longitude: {o.photoCoords.lng.toFixed(5)}
                  </Text>
                )}

                {o.createdAt && <Text style={styles.muted}>Timestamp: {o.createdAt}</Text>}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Garden;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: 'ex',
    paddingVertical: 16,
  },
  row: {
    padding: 16,
    marginVertical: 8,
    backgroundColor: '#cee1ad',
    borderRadius: 8,
    width: '90%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontWeight: '700',
    fontSize: 16,
    color: 'rgb(95, 56, 29)',
    marginBottom: 4,
  },
  muted: {
    color: '#6a5f55',
    marginTop: 4,
    fontStyle: 'italic',
  },
});
