import { useRouter } from "expo-router";
import { collection, getDocs } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { db } from '../api/firebase';

const Bounty = () => {
  const router = useRouter()
  const [non_invasives, setNonInvasives] = useState([]); 
    useEffect(() => {
      const getNonInvasives = async () => {
        const snap = await getDocs(collection(db, 'non_invasive'));
        const data = snap.docs.map((doc) => {
          const rawData = doc.data();
  
          // normalize Firestore Timestamps so they render
          const normalized = Object.fromEntries(
            Object.entries(rawData).map(([k, v]) => (v?.toDate ? [k, v.toDate().toISOString()] : [k, v]))
          );
  
          return { id: doc.id, ...normalized };
        });
  
        console.log('Fetched Natives: ', data);
        setNonInvasives(data); // updates ui
      };
  
      getNonInvasives();
    }, []);

    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#EEE7D0' }}>
        <ScrollView contentContainerStyle={styles.container}>
          {non_invasives.map((non_invasive) => (
            <Pressable key={non_invasive.id} style={styles.card} 
              onPress = {() => {
                router.push({
                  pathname: '/plantpage',
                  params: { plantInfo: non_invasive.id },
                })
              }}
            >
              <Image
                source={{ uri: non_invasive.uri }}
                style={styles.backgroundImage}
                resizeMode="cover"
              />
              <Text style={styles.boardStyle}>{non_invasive.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
};

export default Bounty

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        backgroundColor: '#EEE7D0',
        paddingVertical: 16,
    },
    title: {
        fontWeight: 'bold',
        fontSize: 18
    },
    img: {
        marginVertical: 20
    },
    card: {
        backgroundColor: '#cee1ad',
        padding: 30,
        borderRadius: 5,
        boxShadow: '4px 4px #69884d',
        marginVertical: 20,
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
      color: 'rgb(95, 56, 29)'
    },
    backgroundImage: {
      marginVertical: 20,
      height: 200,
      width: 200,
      alignSelf: 'center',
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 10
      
    }
})