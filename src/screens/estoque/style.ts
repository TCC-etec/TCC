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
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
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

});