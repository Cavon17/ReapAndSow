import { Link } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

const Announcements = () => {
    return (
        <View style={styles.container}>
            <Text style={styles.boardStyle}>Announcements Page</Text>
            <View style={styles.card}>
                <Link href="/" style={styles.link}>Announcement Here! *this leads home rn* </Link>
            </View>
        </View>
    )
}

export default Announcements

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
      height: 250,
      width: 300,
      alignSelf: 'center',
      justifyContent: 'center',
      alignItems: 'center',
      
    }
})