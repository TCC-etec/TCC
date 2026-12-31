import { StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

export const styles = StyleSheet.create({

    container: {
        flex: 1,
        gap: 16,
        paddingBottom: 24,
    },

    h2: {
        fontSize: 16,
        marginLeft: 14,
        marginTop: 17,
        fontWeight: '500',
        color: '#64748B',
    },

    h3: {
        fontSize: 15,
        fontWeight: '500',
        color: '#64748B',
    },

    searchInput: {
        marginLeft: 10,
        marginRight: 10,
    },

    filtroRow: {
        paddingHorizontal: 10,
        gap: 8,
        alignItems: 'center',
    },

    chip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: '#CBD5E1',
        backgroundColor: '#FFFFFF',
    },

    chipAtivo: {
        backgroundColor: colors.infoSecundary ?? '#0F172A',
        borderColor: colors.primary ?? '#0F172A',
    },

    chipTexto: {
        fontSize: 13,
        color: '#475569',
        fontWeight: '600',
    },

    chipTextoAtivo: {
        color: '#FFFFFF',
    },

    avatar: {
        width: 42,
        height: 42,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },

    avatarTexto: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },

    colNome: {
        flex: 1.35,
        paddingRight: 8,
    },

    colQuantidade: {
        flex: 1.25,
        paddingRight: 8,
    },

    colStatus: {
        width: 86,
        alignItems: 'flex-end',
    },

    listaCaixa: {
        paddingHorizontal: 10,
        gap: 10,
    },

    caixaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 12,
        marginHorizontal: 10,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        backgroundColor: '#FFFFFF',
    },

    nomeTexto: {
        fontSize: 14,
        fontWeight: '600',
        color: '#0F172A',
    },

    funcaoTexto: {
        fontSize: 13,
        color: '#475569',
    },

    quantidadeTexto: {
        fontSize: 13,
        color: '#475569',
    },

    statusTexto: {
        fontSize: 12,
        fontWeight: '600',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 999,
        overflow: 'hidden',
        textAlign: 'center',
    },

    statusDisponivel: {
        color: '#15803D',
        backgroundColor: '#DCFCE7',
    },

    statusBaixo: {
        color: '#A16207',
        backgroundColor: '#FEF9C3',
    },

    statusCritico: {
        color: '#B91C1C',
        backgroundColor: '#FEE2E2',
    },

    article: {
        width: '100%',
        gap: 12,
    },

});