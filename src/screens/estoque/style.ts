import { StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        gap: 16,
    },

    h2: {
        fontSize: 16,
        marginLeft: 14,
        marginTop: 17,
        fontWeight: '500',
        color: '#64748B',
    },

    article: {
        width: '100%',
        gap: 12,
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
        flexDirection: 'row',
        gap: 8,
        paddingHorizontal: 10,
    },

    chip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: '#F1F5F9',
        borderWidth: 1,
        borderColor: '#CBD5E1',
    },

    chipAtivo: {
        backgroundColor: colors.infoSecundary ?? '#0F172A',
        borderColor: colors.infoSecundary ?? '#0F172A',
    },

    chipTexto: {
        fontSize: 13,
        fontWeight: '500',
        color: '#334155',
    },

    chipTextoAtivo: {
        color: '#FFFFFF',
    },

    tabelaHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 28,
        paddingTop: 4,
    },

    tabelaTextHeader: {
        color: '#64748B',
        fontWeight: 'bold',
        fontSize: 12,
        letterSpacing: 0.6,
        textTransform: 'uppercase',
    },

    listaCaixa: {
        gap: 12,
        paddingHorizontal: 10,
        paddingBottom: 24,
    },

    caixaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: 'rgba(144, 174, 204, 0.35)',
        borderRadius: 20,
        paddingVertical: 18,
        paddingHorizontal: 18,
    },

    colProduto: {
        flex: 1.35,
        paddingRight: 8,
    },

    colQuantidade: {
        flex: 1,
        paddingRight: 8,
    },

    colStatus: {
        flex: 0.9,
        alignItems: 'flex-start',
    },

    produtoTexto: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1E293B',
    },

    quantidadeTexto: {
        fontSize: 15,
        fontWeight: '400',
        color: '#64748B',
    },

    statusTexto: {
        fontSize: 15,
        fontWeight: '700',
    },

    statusDisponivel: {
        color: colors.infoSecundary ?? '#2575C7',
    },

    statusBaixo: {
        color: '#C98A2E',
    },

    statusCritico: {
        color: '#DC2626',
    },
});