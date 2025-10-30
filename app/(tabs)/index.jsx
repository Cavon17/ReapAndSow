import { Link, useRouter } from 'expo-router';
import { Image, ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import board from '../../assets/images/board.png';
import plantmap from '../../assets/images/plantmap.png';

export default function HomeScreen() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <View style = {{ position: 'relative', overflow:'hidden' }}>
        <ImageBackground source={board} style={styles.backgroundImage}>
          <Text style={styles.bountyBoardStyle}>Bounty Board</Text>
        </ImageBackground>
        <Pressable
          style={styles.bountyBoardOverlay}
          onPress={() => router.push('/bountyboard')}
        />
        <Image
          source={plantmap} style = {{zIndex:2, position: 'absolute'}}
        />
        <Pressable style={styles.mapOverlay} onPress={() => router.push('/locatedplants')} />
      </View>
      <View style={styles.card}> 
        <Link href='/phototaking' style={styles.boardStyle}>Camera</Link>
      </View>
      <View style={styles.card}> 
        <Link href='/garden' style={styles.boardStyle}>Garden</Link>
      </View>
    </View>
  );
}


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
        width: '90%'
    },
    link: {
        borderBottomWidth: 1,
        borderBottomColor: 'rgb(95, 56, 29)',
        color: 'rgb(95, 56, 29)',
        textAlign: 'center',
    },
    bountyBoardStyle: {
      fontWeight: 'bold',
      fontSize: 22,
      textAlign: 'center',
      fontFamily: 'Courier',
      color: 'rgb(95, 56, 29)',
      marginTop: -40,
    },
    boardStyle: {
      fontWeight: 'bold',
      fontSize: 22,
      textAlign: 'center',
      fontFamily: 'Courier',
      color: 'rgb(95, 56, 29)',
    },
    backgroundImage: {
      marginVertical: 20,
      height: 270,
      width: 320,
      alignSelf: 'center',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1
    },
    overlayImage: {
      position: 'absolute',
    },
    mapOverlay: {
      position: 'absolute',
      top: 180,
      left: 50,
      width: 140,
      height: 100,
      //backgroundColor: 'rgba(0,0,0,0.2)', --> just for debugging visibility
      zIndex: 4
    },
    bountyBoardOverlay: {
      position: 'absolute',
      top: 100,
      left: 40,
      width: 250,
      height: 150,
      //backgroundColor: 'rgba(0,0,0,0.2)',  --> just for debugging visibility
      zIndex: 3
    },

})

