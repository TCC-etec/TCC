import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styles } from './style';

type HeaderProps = {
    title: string;
    initials?: string;
    onMenuPress?: () => void;
    onProfilePress?: () => void;
};

export function Header({
    title,
    initials = 'IA',
    onMenuPress,
    onProfilePress,
}: HeaderProps) {
    return (
        <View style={styles.container}>
            <View style={styles.left}>
                <TouchableOpacity
                    onPress={onMenuPress}
                    hitSlop={10}
                    accessibilityLabel="Abrir menu"
                >
                    <Ionicons name="menu" size={28} color="#334155" />
                </TouchableOpacity>

                <Text style={styles.title} numberOfLines={1}>
                    {title}
                </Text>
            </View>

            <TouchableOpacity
                onPress={onProfilePress}
                style={styles.avatar}
                activeOpacity={0.8}
                accessibilityLabel="Perfil do usuário"
            >
                <Text style={styles.avatarText}>{initials}</Text>
            </TouchableOpacity>
        </View>
    );
}