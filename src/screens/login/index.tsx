import { useState, useRef } from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
    Image,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { styles } from './style';

export default function Login() {

    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [loading, setLoading] = useState(false);

    const senhaRef = useRef<any>(null);

    function handleSubmit() {
        const emailLimpo = email.trim();

        if (!emailLimpo || !senha) {
            setErro('Preencha e-mail e senha.');
            return;
        }

        setErro('');
        setLoading(true);

        try {

            console.log({ email: emailLimpo, senha });

        } catch {

            setErro('Não foi possível entrar. Tente novamente.');

        } finally {

            setLoading(false);

        }

    }

    return (

        <View style={styles.container}>

            <Image
                source={require('../../../assets/images/fundo_login.png')}
                style={styles.backgroundImage}
                resizeMode='cover'
            />

            <KeyboardAvoidingView
                style={styles.main}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={styles.article}>

                    <Text style={styles.h1}>Bem-vindo de volta</Text>
                    <Text style={styles.h2}>Acesse sua conta</Text>

                    <View style={styles.form}>

                        {erro ? <Text style={styles.erro}>{erro}</Text> : null}

                        <Text style={styles.p}>E-mail</Text>
                        <TextInput
                            style={styles.input}
                            placeholder='Digite seu e-mail'
                            placeholderTextColor="#94A3B8"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType='email-address'
                            autoCapitalize='none'
                            autoCorrect={false}
                            textContentType='emailAddress'
                            returnKeyType='next'
                            onSubmitEditing={() => senhaRef.current?.focus()}
                        />

                        <Text style={styles.p}>Senha</Text>
                        <TextInput
                            ref={senhaRef}
                            style={styles.input}
                            placeholder='Digite sua senha'
                            placeholderTextColor="#94A3B8"
                            value={senha}
                            onChangeText={setSenha}
                            secureTextEntry
                            textContentType='password'
                            returnKeyType='done'
                            onSubmitEditing={handleSubmit}
                        />

                        <Pressable>
                            <Text style={styles.link}>Esqueceu sua senha?</Text>
                        </Pressable>

                        <Pressable style={styles.button} onPress={handleSubmit} disabled={loading}>
                            <Text style={styles.textButton}>
                                {loading ? 'Entrando...' : 'Entrar'}
                            </Text>
                        </Pressable>

                        <Text style={styles.h3}>Instituição dos Vicentinos • Sistema de gestão</Text>

                    </View>



                </View>
            </KeyboardAvoidingView>

        </View>
    )
}