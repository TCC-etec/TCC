import { StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

export const styles = StyleSheet.create({

    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: 'rgba(144, 174, 204, 0.35)',
        borderRadius: 10,
        paddingHorizontal: 12,
        height: 44,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#0F172A',
        paddingVertical: 0,
        fontWeight: 500,
    },

})