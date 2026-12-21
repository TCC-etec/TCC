import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, Image } from 'react-native';
import { styles } from './style';

export default function Login() {

    const [ email, setEmail ] = useState('');
    const [ senha, setSenha ] = useState('');

    return (

        <View style={styles.container}>

            <Image 
            source={require('../../../assets/images/fundo_login.png')}
            style = {styles.backgroundImage}
            resizeMode='cover'
            />
            
        </View>
    )
}