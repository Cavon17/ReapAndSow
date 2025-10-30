import { useLocalSearchParams, useRouter } from 'expo-router';
import { doc, GeoPoint, serverTimestamp, setDoc } from 'firebase/firestore';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../api/firebase';

function extractTopSuggestions(resultsStr, topN = 3) {

  try {
    const parsed = resultsStr ? JSON.parse(resultsStr) : {};

    if (Array.isArray(parsed)) {
      return parsed
        .slice()
        .sort((a, b) => (b?.probability ?? 0) - (a?.probability ?? 0))
        .slice(0, topN);
    }

    const suggestionsRawData =
      parsed?.result?.classification?.suggestions ??
      parsed?.classification?.suggestions ??
      parsed?.suggestions ?? // extra fallback
      [];

    const arr = Array.isArray(suggestionsRawData) ? suggestionsRawData : [];
    return arr
      .slice()
      .sort((a, b) => (b?.probability ?? 0) - (a?.probability ?? 0))
      .slice(0, topN);
  } catch (e) {
    console.warn("extractTopSuggestions failed:", e);
    return [];
  }
}


async function postObservation(suggestionsArray, identifier, downloadUrl1, downloadUrl2, downloadUrl3, photoCoords) {
  if (!identifier) throw new Error('Missing identifier for observation doc id');
  await setDoc(doc(db, 'user_observations', String(identifier)), {
    observations: suggestionsArray,
    createdAt: serverTimestamp(),
    photoUrl1: downloadUrl1 ?? null,
    photoUrl2: downloadUrl2 ?? null,
    photoUrl3: downloadUrl3 ?? null,
    photoCoords: photoCoords
      ? new GeoPoint(Number(photoCoords.latitude), Number(photoCoords.longitude))
      : null,
  });
}

const Identification = () => {
  const [posted, setPosted] = useState(false);
  const params = useLocalSearchParams();
  const router = useRouter();

  // Normalize router params 
  const resultsStr     = Array.isArray(params.results)      ? params.results[0]      : params.results;
  const downloadUrl1   = Array.isArray(params.downloadUrl1) ? params.downloadUrl1[0] : params.downloadUrl1;
  const downloadUrl2   = Array.isArray(params.downloadUrl2) ? params.downloadUrl2[0] : params.downloadUrl2;
  const downloadUrl3   = Array.isArray(params.downloadUrl3) ? params.downloadUrl3[0] : params.downloadUrl3;
  const photoCoordsStr = Array.isArray(params.photoCoords)  ? params.photoCoords[0]  : params.photoCoords;

  const identifierParam = Array.isArray(params.identifier) ? params.identifier[0] : params.identifier;
  const identifier = identifierParam || uuidv4();

  // Parse the full response, + drill into .result.classification.suggestions
  let parsed = {};
try {
  parsed = resultsStr ? JSON.parse(resultsStr) : {};
} catch {
  console.warn('Bad results JSON:', resultsStr);
  parsed = {};
}

// Get suggestions, sort desc by probability, + take top 3

const suggestionsTop3 = extractTopSuggestions(resultsStr, 3);

  // Parse coords
  let parsedCoords = null;
  if (photoCoordsStr) {
    try {
      parsedCoords = JSON.parse(photoCoordsStr); // { latitude, longitude}
    } catch {
      console.warn('Bad photoCoords JSON:', photoCoordsStr);
    }
  }
  

  return (
    <View style={styles.container}>
      <Text style={styles.boardStyle}>Your likely plant candidates are:</Text>

      <View style={styles.card}>
            {Array.isArray(suggestionsTop3) && suggestionsTop3.length > 0 ? (
                suggestionsTop3.map((suggestion, idx) => (
                <View key={idx}>
                    <Pressable onPress={() => router.push({ pathname: '/plantpage', params: { name: suggestion?.name ?? '' } })}>
                        <Text style={styles.link}>{suggestion?.name ?? 'Unnamed'}</Text>
                    </Pressable>
                    {typeof suggestion?.probability === 'number' && (
                        <Text style = {styles.normalText}>{Math.round(suggestion.probability * 100)} % chance</Text>
                    )}
                </View>
            ))
        ) : (
          <Text>No suggestions found.</Text>
        )}
        {!!parsedCoords && (
          <Text style = {[styles.normalText, {marginVertical: 20}]}>
            Coords: {parsedCoords.latitude}, {parsedCoords.longitude} ({parsedCoords.source || 'unknown'})
          </Text>
        )}
      </View>
      <View style = {styles.purpleCard}>
        <Pressable
          onPress={async () => {
            try {
              await postObservation(
                suggestionsTop3,
                identifier,
                downloadUrl1,
                downloadUrl2,
                downloadUrl3,
                parsedCoords
              );
              setPosted(true); 
            } catch (e) {
              console.warn('postObservation failed:', e);
            }
          }}
          style={({ pressed }) => [
            {
              borderRadius: 5,
              alignItems: 'center',
              justifyContent: 'center',
            },
          ]}
        >
          <Text style={{ fontFamily: 'Courier', color: 'rgb(95,56,29)', fontWeight: 'bold' }}>
            {posted ? 'Posted!' : 'Post'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};
  
export default Identification;



const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#EEE7D0'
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
        marginVertical: 30,
        marginHorizontal: 30
    },
    purpleCard: {
        backgroundColor: 'rgb(234, 200, 228)',
        padding: 30,
        borderRadius: 5,
        boxShadow: '4px 4px rgb(171, 134, 171)',
        marginVertical: 30,
        marginHorizontal: 30
    },
    link: {
        borderBottomWidth: 1,
        borderBottomColor: 'rgb(95, 56, 29)',
        color: 'rgb(95, 56, 29)',
        textAlign: 'center',
        fontFamily: 'courier',
        fontSize: 14
    },
    normalText: {
        color: 'rgb(95, 56, 29)',
        textAlign: 'center',
        fontFamily: 'courier',
        fontSize: 14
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
      height: 250,
      width: 300,
      alignSelf: 'center',
      justifyContent: 'center',
      alignItems: 'center',
      
    }
})