import { StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        gap: 16,
    },

    h2: {
        fontSize: 20,
        fontWeight: '600',
        color: '#0F172A',
    },

    article: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 12,
    },

    coletados: {
        minWidth: 0,
        width: '48%',
        borderWidth: 1,
        borderColor: 'rgba(144, 174, 204, 0.15)',
        backgroundColor: colors.primary,
        borderRadius: 8,
        padding: 12,
    },

    estoque: {
        minWidth: 0,
        width: '48%',
        borderWidth: 1,
        borderColor: 'rgba(144, 174, 204, 0.15)',
        backgroundColor: colors.primary,
        borderRadius: 8,
        paddingTop: 16,
        paddingLeft: 12,
        paddingBottom: 16,
        paddingRight: 12,
    },

    usuariosAtivos: {
        minWidth: 0,
        width: '48%',
        borderWidth: 1,
        borderColor: 'rgba(144, 174, 204, 0.15)',
        backgroundColor: colors.primary,
        borderRadius: 8,
        paddingTop: 16,
        paddingLeft: 12,
        paddingBottom: 16,
        paddingRight: 12,
    },

    eventosFuturos: {
        minWidth: 0,
        width: '48%',
        borderWidth: 1,
        borderColor: 'rgba(144, 174, 204, 0.15)',
        backgroundColor: colors.primary,
        borderRadius: 8,
        paddingTop: 16,
        paddingLeft: 12,
        paddingBottom: 16,
        paddingRight: 12,
    },

    alertasEstoque: {
        minWidth: 0,
        width: '48%',
        borderWidth: 1,
        borderColor: 'rgba(144, 174, 204, 0.15)',
        backgroundColor: colors.primary,
        borderRadius: 8,
        paddingTop: 16,
        paddingLeft: 12,
        paddingBottom: 16,
        paddingRight: 12,
    },

    circle: {
        fontSize: 35,
        color: '#E6F0FA',
    },

    circleAlertas: {
        fontSize: 35,
        color: '#F8EDE3',
    },

    h3: {
        fontSize: 15,
        fontWeight: '500',
        color: '#64748B',
    },

    value: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.infoSecundary,
    },

    value02: {
        fontSize: 20,
        fontWeight: '700',
        color: '#3e94df',
    },

    value03: {
        fontSize: 20,
        fontWeight: '700',
        color: '#c87120'

    },

    infoAdicionais: {
        flexDirection: 'row',
        gap: 12,
    },

    atividadesRecente: {
        minWidth: 0,
        width: '48%',
        height: 150,
        borderWidth: 1,
        borderColor: 'rgba(144, 174, 204, 0.15)',
        backgroundColor: colors.primary,
        borderRadius: 8,
        paddingTop: 16,
        paddingLeft: 12,
        paddingBottom: 16,
        paddingRight: 12,
    },

    ultimosCadastros: {
        minWidth: 0,
        width: '48%',
        borderWidth: 1,
        borderColor: 'rgba(144, 174, 204, 0.15)',
        backgroundColor: colors.primary,
        borderRadius: 8,
        paddingTop: 16,
        paddingLeft: 12,
        paddingBottom: 16,
        paddingRight: 12,
    },

});