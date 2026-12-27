import { colors } from "../../theme/colors";
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({

    container: {
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 16,
        marginVertical: 10,
    },

    titulo: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0f172a',
    },

    subtitulo: {
        fontSize: 13,
        color: '#64748b',
        marginTop: 5,
    },

    unidades: {
        flexDirection: 'row',
        gap: 10,
        marginVertical: 20,
    },

    botaoUnidade: {
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 8,
        backgroundColor: '#f1f5f9',
    },

    unidadeAtiva: {
        backgroundColor: '#2563eb',
    },

    textoUnidade: {
        color: '#475569',
        fontWeight: '500',
    },

    textoAtivo: {
        color: '#ffffff',
    },

    legenda: {
        flexDirection: 'row',
        gap: 20,
        marginBottom: 15,
    },

    entrada: {
        color: '#2563eb',
        fontSize: 13,
    },

    saida: {
        color: '#93c5fd',
        fontSize: 13,
    },

    textoEixo: {
        color: '#64748b',
        fontSize: 11,
    },

    centralizado: {
        padding: 30,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
    },

    erro: {
        color: '#dc2626',
        textAlign: 'center',
    },

});

export default styles;
