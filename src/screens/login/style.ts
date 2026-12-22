import { StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

export const styles = StyleSheet.create({

    container: {
        flex: 1,
        position: 'relative',
        backgroundColor: colors.primary,
        fontFamily: 'Arial',

    },

    backgroundImage: {
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        width: '100%',
        height: '100%',
    },

    main: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    article: {
        width: 350,
        height: 500,
        backgroundColor: colors.primary,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
    },

    h1: {
        fontWeight: 'bold',
        fontSize: 22,
    },

    h2: {
        fontSize: 16,
    },

    p: {
        fontWeight: 'bold',
        fontSize: 16,
    },

    form: {
        width: '80%',
        gap: 10,

    },

    input: {
        fontSize: 16,
        borderWidth: 1,
        borderColor: 'rgba(120, 170, 220, 0.24)',
        backgroundColor: 'rgba(235, 245, 255, 0.54)',
        borderRadius: 5,
        padding: 10,
        color: colors.text,
        fontFamily: 'Arial',
        fontWeight: 400,
    },

    erro: {
        color: colors.infoSecundary,
        fontSize: 13,
        marginTop: 4,
    },

    link: {
        color: colors.infoSecundary,
        fontSize: 14,
        textAlign: 'right',
        marginTop: 5,
    },

    button: {
        marginTop: 10,
        backgroundColor: colors.infoSecundary,
        padding: 15,
        alignItems: 'center',
        borderRadius: 5,

    },

    textButton: {
        color: colors.primary,
        fontWeight: 'bold',
        fontFamily: 'Arial',
        fontSize: 16,
    },

    h3: {
        fontSize: 12,
        textAlign: 'center',
        marginTop: 15,
        color: '#8e9db1',
    },


})