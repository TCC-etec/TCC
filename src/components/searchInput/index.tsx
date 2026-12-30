import { View, TextInput, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styles } from './style';

type SearchInputProps = {
    value: string;
    onChangeText: (text: string) => void;
    onSubmit?: () => void;
    placeholder?: string;
    iconName?: React.ComponentProps<typeof Ionicons>['name'];
};

export function SearchInput({
    value,
    onChangeText,
    onSubmit,
    placeholder = 'Buscar item',
    iconName = 'search-outline',
}: SearchInputProps) {
    return (
        <View style={styles.container}>
            <Ionicons name="search-outline" size={20} color="#64748B" />

            <TextInput
                value={value}
                onChangeText={onChangeText}
                onSubmitEditing={onSubmit}
                placeholder={placeholder}
                placeholderTextColor="#94A3B8"
                style={styles.input}
                returnKeyType="search"
                autoCapitalize="none"
                autoCorrect={false}
                clearButtonMode="never"
            />

            {value.length > 0 && (
                <Pressable onPress={() => onChangeText('')} hitSlop={8}>
                    <Ionicons name="close-circle" size={18} color="#94A3B8" />
                </Pressable>
            )}
        </View>
    );
}