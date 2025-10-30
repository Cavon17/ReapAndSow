import { useLocalSearchParams } from 'expo-router';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { db } from '../api/firebase';

export default function Plants() {
  const params = useLocalSearchParams();
  console.log('route params ->', params);

  // name comes from Identification
  const rawName = params.name ?? params.plant;
  const plantName = Array.isArray(rawName) ? rawName[0] : rawName;

  // id comes from list cards ( passes plantInfo: <doc.id>)
  const rawId = params.id ?? params.plantInfo;
  const plantId = Array.isArray(rawId) ? rawId[0] : rawId;

  const [plantData, setPlantData] = useState(null);
  const [isInvasive, setIsInvasive] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      try {
        // 1) test id
        if (plantId) {
          for (const col of ['invasive', 'non_invasive']) {   
            const ref = doc(db, col, plantId);
            const snap = await getDoc(ref);
            if (snap.exists()) {
              if (!mounted) return;
              setPlantData({ id: snap.id, ...snap.data() });
              setIsInvasive(col === 'invasive');
              return;
            }
          }
        }

        // 2) name query
        if (plantName) {
          const invasiveQuery = query(collection(db, 'invasive'), where('scientific_name', '==', plantName));
          const inv = await getDocs(invasiveQuery);
          if (!inv.empty) {
            const docRef = inv.docs[0];
            if (!mounted) return;
            setPlantData({ id: docRef.id, ...docRef.data() });
            setIsInvasive(true);
            return;
          }

          const nonInvasiveQuery = query(collection(db, 'non_invasive'), where('scientific_name', '==', plantName));
          const nonInvasive = await getDocs(nonInvasiveQuery);
          if (!nonInvasive.empty) {                           
            const docRef = nonInvasive.docs[0];               
            setPlantData({ id: docRef.id, ...docRef.data() });
            setIsInvasive(false);
            return;
          }
        }

        if (mounted) { setPlantData(null); setIsInvasive(null); }
      } catch (e) {
        console.error('Error loading plant data', e);
        if (mounted) { setPlantData(null); setIsInvasive(null); }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => { mounted = false; };
  }, [plantId, plantName]); 

  // UI guards
  if (!plantId && !plantName) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.boardStyle}>No plant provided</Text>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator />
        <Text style={{ marginTop: 8 }}>Loading…</Text>
      </SafeAreaView>
    );
  }

  if (!plantData) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.boardStyle}>Sorry, we dont currently have a profile on this plant.</Text>
      </SafeAreaView>
    );
  }
  if (isInvasive === true) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#EEE7D0' }}>
        <ScrollView contentContainerStyle={styles.container}>
          {!!plantData.uri && (
            <Image source={{ uri: plantData.uri }} style={styles.backgroundImage} resizeMode="cover" />
          )}
          <Text style={styles.boardStyle}>{plantData.name ?? plantData.id}</Text>
          <View style = {styles.purpleCard}>
            <Text style = {styles.title}>General Information</Text>
            <Text>{'\n'}</Text>
            <Text style = {styles.text}>Scientific Name:</Text>
            {plantData.scientific_name ? <Text style={styles.text}>{plantData.scientific_name}</Text> : null}
            <Text>{'\n'}</Text>
            <Text style={styles.text}>
                Bounty:
                {isInvasive && <Text style = {styles.text}> {plantData.bounty}</Text>}
                {'\n'}
            </Text>
          </View>
          <Text style = {styles.title}>Habitat</Text>
          {plantData.habitat ? <Text style={styles.text}>{plantData.habitat}</Text> : null}
          <Text>{'\n'}</Text>
          <Text style = {styles.title}>Identifying Characteristics</Text>
          {plantData.identifying_characteristics ? <Text style={styles.text}>{plantData.identifying_characteristics}</Text> : null}
          <Text>{'\n'}</Text>
          <Text style = {styles.title}>Similar Plants</Text>
          {plantData.similar_plants ? <Text style={styles.text}>{plantData.similar_plants}</Text> : null}
          <Text>{'\n'}</Text>
          <Text style = {styles.title}>Removal</Text>
          {plantData.environmental_damage ? <Text style={styles.text}>{plantData.environmental_damage}</Text> : null}
          {plantData.removal ? <Text style={styles.text}>{plantData.removal}</Text> : null}

        </ScrollView>
      </SafeAreaView>
    );
  };
  if (isInvasive === false) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#EEE7D0' }}>
        <ScrollView contentContainerStyle={styles.container}>
          {!!plantData.uri && (
            <Image source={{ uri: plantData.uri }} style={styles.backgroundImage} resizeMode="cover" />
          )}
          <Text style={styles.boardStyle}>{plantData.name ?? plantData.id}</Text>
          <View style = {styles.purpleCard}>
            <Text style = {styles.title}>General Information</Text>
            <Text>{'\n'}</Text>
            <Text style = {styles.text}>Scientific Name:</Text>
            {plantData.scientific_name ? <Text style={styles.text}>{plantData.scientific_name}</Text> : null}
            <Text>{'\n'}</Text>
            <Text style={styles.text}>
                Type of Plant:
                {isInvasive && <Text style = {styles.text}> {plantData.type_of_plant}</Text>}
                {'\n'}
            </Text>
            {plantData.size ? <Text style={styles.text}>{plantData.size}</Text> : null}
            <Text>{'\n'}</Text>
          </View>
          <Text style = {styles.title}>Habitat</Text>
          {plantData.habitat ? <Text style={styles.text}>{plantData.habitat}</Text> : null}
          <Text>{'\n'}</Text>
          <Text style = {styles.title}>Envirnomental Benefits</Text>
          {plantData.environmental_benefits ? <Text style={styles.text}>{plantData.environmental_benefits}</Text> : null}
          <Text>{'\n'}</Text>
          <Text style = {styles.title}>Invasive Species to Replace</Text>
          {plantData.invasive_species_replacement ? <Text style={styles.text}>{plantData.invasive_species_replacement}</Text> : null}
          <Text>{'\n'}</Text>
          <View style = {styles.purpleCard}>
            <Text style = {styles.title}>Caretaking</Text>
            {plantData.environmental_damage ? <Text style={styles.text}>Optimal Light Level: {plantData.optimal_light}</Text> : null}
            {plantData.environmental_damage ? <Text style={styles.text}>Optimal Soil: {plantData.optimal_soil}</Text> : null}
            {plantData.environmental_damage ? <Text style={styles.text}>Optimal Water Level: {plantData.optimal_water}</Text> : null}
            {plantData.environmental_damage ? <Text style={styles.text}>Blooming season: {plantData.blooming_season}</Text> : null}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  };
}


const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        paddingVertical: 24, 
    },
    title: {
        fontWeight: 'bold',
        fontSize: 18,
        borderBottomWidth: 1,
        borderBottomColor: 'rgb(95, 56, 29)',
        color: 'rgb(95, 56, 29)',
        textAlign: 'center',
    },
    img: {
        marginVertical: 20
    },
    card: {
        backgroundColor:'rgb(206, 225, 173)',
        padding: 30,
        borderRadius: 5,
        marginVertical: 30,
        marginHorizontal: 30
    },
    purpleCard: {
        backgroundColor: '#eac8e4',
        padding: 30,
        borderRadius: 5,
        marginVertical: 30,
        marginHorizontal: 30
    },
    link: {
        borderBottomWidth: 1,
        borderBottomColor: 'rgb(95, 56, 29)',
        color: 'rgb(95, 56, 29)',
        textAlign: 'center',
    },
    boardStyle: {
      fontWeight: 'bold',
      fontSize: 22,
      textAlign: 'center',
      fontFamily: 'Courier',
      color: 'rgb(95, 56, 29)',
      marginVertical: 15,
    },
    text: {
      fontSize: 14,
      textAlign: 'center',
      fontFamily: 'Courier',
      color: 'rgb(95, 56, 29)'
    },
    backgroundImage: {
      marginVertical: 20,
      height: 250,
      width: 300,
      alignSelf: 'center',
      justifyContent: 'center',
      alignItems: 'center',
      
    },
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#EEE7D0',
    },
})

